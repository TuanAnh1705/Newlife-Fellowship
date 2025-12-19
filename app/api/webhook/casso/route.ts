/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // ✅ Import đúng cách từ lib, không new PrismaClient()

export async function POST(req: NextRequest) {
  
  try {
    const body = await req.json();
    
    if (!body.data) {
      console.error('❌ Invalid Webhook Data: No data field');
      return NextResponse.json({ success: false, error: 'No data field' }, { status: 400 });
    }

    const transactions = Array.isArray(body.data) ? body.data : [body.data];

    for (const transaction of transactions) {
      console.log('Processing transaction:', transaction.description);

      const {
        id,                   // Casso ID
        tid,                  // Transaction ID
        description,          // Nội dung CK
        amount,               // Số tiền
        when,                 // Thời gian 
        transactionDateTime,  // Thời gian 
      } = transaction;

      // Chuẩn hóa thời gian
      const transactionDate = when || transactionDateTime || new Date();

      // Validate
      if (!description || !amount) {
        console.warn('Skipping transaction missing description or amount');
        continue; 
      }

      // Tìm mã đơn hàng (HOTEL...) trong nội dung
      const paymentRefMatch = description.match(/HOTEL\d+/i);
      
      if (!paymentRefMatch) {
        console.warn(' No paymentRef found in:', description);
        // Log giao dịch không khớp vào DB để đối soát sau này
        await prisma.paymentLog.create({
          data: {
            type: 'unmatched_webhook',
            cassoTransactionId: String(id),
            amount: amount, 
            description: description,
            status: 'ignored',
            metadata: JSON.stringify(transaction)
          }
        });
        continue; // Bỏ qua giao dịch này, đi tiếp giao dịch sau (nếu có)
      }

      const paymentRef = paymentRefMatch[0];
      console.log('Payment Ref found:', paymentRef);

      //Tìm Payment đang pending trong DB
      const payment = await prisma.payment.findFirst({
        where: {
          status: 'pending',
          paymentMethod: 'qr_banking',
          metadata: {
            contains: paymentRef // Tìm chuỗi HOTELxxx trong metadata
          }
        },
        include: { booking: true }
      });

      if (!payment) {
        console.warn('Payment record not found/pending for:', paymentRef);
        continue;
      }

      // Kiểm tra số tiền (Cho phép sai số nhỏ)
      const expectedAmount = Number(payment.amount);
      const receivedAmount = Number(amount);
      
      if (Math.abs(receivedAmount - expectedAmount) > 1000) {
        console.warn('Amount mismatch:', { expected: expectedAmount, received: receivedAmount });
        await prisma.paymentLog.create({
            data: {
                type: 'amount_mismatch',
                paymentId: payment.id,
                amount: receivedAmount,
                expectedAmount: expectedAmount,
                description: `Received ${receivedAmount} but expected ${expectedAmount}`,
                status: 'review_needed'
            }
        });
        continue; // Không auto confirm nếu sai tiền
      }

      // Cập nhật thành công (Dùng transaction để an toàn dữ liệu)
      await prisma.$transaction(async (tx: any) => {
        // Update Payment
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: 'completed',
            paymentDate: new Date(transactionDate),
            stripeAmount: receivedAmount, // Lưu tạm số tiền thực nhận vào đây hoặc trường khác 
            metadata: JSON.stringify({
              ...JSON.parse(payment.metadata || '{}'),
              casso_tid: tid || id,
              webhook_verified: true
            })
          }
        });

        // Update Booking
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: {
            statusId: 2, // 2 = Confirmed/Paid
            paymentAmount: receivedAmount,
            paymentDate: new Date(transactionDate),
            paymentMethod: 'qr_banking'
          }
        });

        // Log Success
        await tx.paymentLog.create({
          data: {
            type: 'webhook_success',
            paymentId: payment.id,
            amount: receivedAmount,
            description: description,
            status: 'completed',
            cassoTransactionId: String(id)
          }
        });
      });

      console.log('Payment verified & updated successfully!');
    }

    return NextResponse.json({ success: true, message: 'Webhook processed' }, { status: 200 });

  } catch (error: any) {
    console.error(' Webhook Error:', error);
    return NextResponse.json(
      { success: false, error: error.message }, 
      { status: 500 }
    );
  }
}