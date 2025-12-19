/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 🛑 QUAN TRỌNG: Tắt Static Cache của Next.js để dữ liệu luôn mới nhất
export const dynamic = 'force-dynamic';

// GET: Kiểm tra trạng thái thanh toán hiện tại
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const paymentId = searchParams.get('paymentId');

    if (!paymentId) {
      return NextResponse.json({ error: 'Missing paymentId' }, { status: 400 });
    }

    // Luôn query trực tiếp từ Database
    const payment = await prisma.payment.findUnique({
      where: { id: parseInt(paymentId) },
      include: {
        booking: {
          select: {
            id: true,
            status: true,
            customerId: true
          }
        }
      }
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      status: payment.status, // Frontend sẽ dựa vào field này (pending | completed)
      payment: {
        id: payment.id,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod,
        bookingId: payment.bookingId,
      },
    });

  } catch (error: any) {
    console.error('❌ Payment status check error:', error);
    return NextResponse.json(
      { error: error.message || 'Cannot check payment status' },
      { status: 500 }
    );
  }
}

// POST: Dùng để xác nhận thủ công (Backup trường hợp Webhook lỗi)
// Trong luồng tự động, Frontend chủ yếu dùng GET, nhưng giữ lại API này để Admin dùng hoặc test
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { paymentId, paymentRef } = body;

    console.log('🔍 Manual Verification Request:', { paymentId, paymentRef });

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    if (payment.status === 'completed') {
      return NextResponse.json({
        success: true,
        status: 'completed',
        message: 'Thanh toán đã hoàn tất',
      });
    }

    // Logic xác thực thủ công (ví dụ so sánh paymentRef)
    const metadata = JSON.parse(payment.metadata || '{}');
    if (metadata.paymentRef !== paymentRef) {
      return NextResponse.json({ error: 'Invalid Payment Ref' }, { status: 400 });
    }

    // Cập nhật DB
    await prisma.$transaction(async (tx) => {
        await tx.payment.update({
            where: { id: paymentId },
            data: { status: 'completed', paymentDate: new Date() }
        });
        await tx.booking.update({
            where: { id: payment.bookingId },
            data: { statusId: 2, paymentAmount: payment.amount }
        });
    });

    return NextResponse.json({
      success: true,
      status: 'completed',
      message: 'Xác nhận thủ công thành công',
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}