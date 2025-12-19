/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface CreateQRPaymentBody {
  bookingDetailId: number;
  amount: number;
  checkIn: string;
  checkOut: string;
  customerId: number;
  bookingData: {
    roomId: number;
    roomType: string;
    roomPrice: number;
    nights: number;
    hotelName: string;
    hotelAddress: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    services: {
      id: number;
      name: string;
      price: number;
      quantity: number;
    }[];
  };
}

export async function POST(req: Request) {
  try {
    const body: CreateQRPaymentBody = await req.json();
    const { bookingDetailId, amount, checkIn, checkOut, customerId, bookingData } = body;

    console.log('Creating QR Payment:', {
      bookingDetailId,
      amount,
      customerId,
    });

    // Validate input
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Số tiền không hợp lệ', success: false },
        { status: 400 }
      );
    }

    if (!bookingDetailId || !customerId) {
      return NextResponse.json(
        { error: 'Thiếu thông tin đặt phòng', success: false },
        { status: 400 }
      );
    }

    // Check if booking detail exists and hasn't been processed
    const existingBookingDetail = await prisma.bookingDetail.findUnique({
      where: { id: bookingDetailId },
      include: {
        booking: true,
        room: { include: { hotel: true } },
      }
    });

    if (!existingBookingDetail) {
      return NextResponse.json(
        { error: 'Không tìm thấy thông tin đặt phòng', success: false },
        { status: 404 }
      );
    }

    if (existingBookingDetail.bookingId) {
      return NextResponse.json(
        { error: 'Đơn đặt phòng này đã được xử lý', success: false },
        { status: 400 }
      );
    }

    // Check if default booking status exists, create if not
    let defaultStatus = await prisma.bookingStatus.findFirst({
      where: { statusName: 'pending' }
    });

    if (!defaultStatus) {
      defaultStatus = await prisma.bookingStatus.create({
        data: { statusName: 'pending' }
      });
      console.log('Created default booking status:', defaultStatus);
    }

    // Generate unique payment reference
    const paymentRef = `HOTEL${bookingDetailId}${Date.now().toString().slice(-6)}`;

    // Bank configuration from environment
    const bankConfig = {
      accountNo: process.env.BANK_ACCOUNT_NO || '',
      accountName: process.env.BANK_ACCOUNT_NAME || '',
      bankBin: process.env.BANK_ID || '970422', // MB Bank default
      bankName: process.env.BANK_NAME || 'MB Bank',
    };

    // Validate bank config
    if (!bankConfig.accountNo) {
      return NextResponse.json(
        { error: 'Chưa cấu hình thông tin ngân hàng', success: false },
        { status: 500 }
      );
    }

    // Create payment description
    const description = `${paymentRef} ${bookingData.hotelName.substring(0, 20)}`;

    // Generate QR code using VietQR API directly (most reliable method)
    const qrContent = `https://img.vietqr.io/image/${bankConfig.bankBin}-${bankConfig.accountNo}-compact2.jpg?amount=${amount}&addInfo=${encodeURIComponent(description)}&accountName=${encodeURIComponent(bankConfig.accountName)}`;
    const qrDataURL = qrContent;

    console.log('QR Code URL generated successfully');

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          customerId: customerId,
          checkInExpected: new Date(checkIn),
          checkOutExpected: new Date(checkOut),
          paymentAmount: amount,
          paymentMethod: 'qr_banking',
          totalPrice: amount,
          statusId: defaultStatus.id,
        },
      });

      await tx.bookingDetail.update({
        where: { id: bookingDetailId },
        data: { bookingId: booking.id },
      });

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: amount,
          paymentMethod: 'qr_banking',
          status: 'pending',
          paymentDate: new Date(),
          metadata: JSON.stringify({
            paymentRef,
            qrContent,
            qrDataURL,
            bankInfo: {
              accountNo: bankConfig.accountNo,
              accountName: bankConfig.accountName,
              bankName: bankConfig.bankName,
              bankBin: bankConfig.bankBin,
            },
            roomType: bookingData.roomType,
            roomPrice: bookingData.roomPrice,
            nights: bookingData.nights,
            hotelName: bookingData.hotelName,
            hotelAddress: bookingData.hotelAddress,
            services: bookingData.services,
            customerName: bookingData.customerName,
            customerEmail: bookingData.customerEmail,
            customerPhone: bookingData.customerPhone,
            description,
            amount,
            createdAt: new Date().toISOString(),
            generatedBy: 'vietqr-api-direct',
          }),
        },
      });

      return { booking, payment };
    });

    console.log('QR Payment created successfully:', {
      bookingId: result.booking.id,
      paymentId: result.payment.id,
      paymentRef,
    });

    return NextResponse.json({
      success: true,
      paymentRef,
      qrContent: qrDataURL,
      qrDataURL,
      bankInfo: {
        accountNo: bankConfig.accountNo,
        accountName: bankConfig.accountName,
        bankName: bankConfig.bankName,
        bankBin: bankConfig.bankBin,
      },
      amount,
      description,
      bookingId: result.booking.id,
      paymentId: result.payment.id,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });

  } catch (error: any) {
    console.error('QR Payment creation error:', error);

    return NextResponse.json(
      {
        error: error.message || 'Không thể tạo mã QR thanh toán',
        success: false,
        errorType: 'qr_creation_error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return list of supported banks
  const supportedBanks = [
    { bin: '970422', shortName: 'MB', name: 'MB Bank' },
    { bin: '970436', shortName: 'VCB', name: 'Vietcombank' },
    { bin: '970407', shortName: 'TCB', name: 'Techcombank' },
    { bin: '970432', shortName: 'VPB', name: 'VPBank' },
    { bin: '970416', shortName: 'ACB', name: 'ACB' },
    { bin: '970415', shortName: 'VTB', name: 'VietinBank' },
    { bin: '970403', shortName: 'STB', name: 'Sacombank' },
    { bin: '970405', shortName: 'Agribank', name: 'Agribank' },
    { bin: '970418', shortName: 'BIDV', name: 'BIDV' },
    { bin: '970419', shortName: 'NCB', name: 'NCB' },
    { bin: '970448', shortName: 'OCB', name: 'OCB' },
    { bin: '970414', shortName: 'OJB', name: 'OceanBank' },
  ];

  return NextResponse.json({
    success: true,
    banks: supportedBanks,
    message: 'Danh sách ngân hàng hỗ trợ QR Banking',
  });
}