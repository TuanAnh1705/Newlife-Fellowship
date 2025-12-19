/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20' as any,
});

interface BookingData {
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
}

interface PaymentDetails {
  amount: number;
  currency: string;
  paymentMethod: any;
  stripePaymentIntentId: string;
}

interface ConfirmPaymentBody {
  paymentIntentId: string;
  bookingDetailId: number;
  customerId: number;
  checkIn: string;
  checkOut: string;
  paymentAmount: number;
  bookingData: BookingData;
  paymentDetails: PaymentDetails;
}

export async function POST(req: Request) {
  try {
    const body: ConfirmPaymentBody = await req.json();
    const {
      paymentIntentId,
      bookingDetailId,
      customerId,
      checkIn,
      checkOut,
      paymentAmount,
      bookingData,
      paymentDetails,
    } = body;

    console.log('Processing payment confirmation:', {
      paymentIntentId,
      bookingDetailId,
      customerId,
      amount: paymentAmount,
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
    });

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json(
        {
          error: 'Thanh toán chưa hoàn thành',
          paymentStatus: paymentIntent.status,
          success: false
        },
        { status: 400 }
      );
    }

    console.log('Stripe payment verified:', paymentIntent.status);

    const existingBookingDetail = await prisma.bookingDetail.findUnique({
      where: { id: bookingDetailId },
      include: {
        booking: true,
        room: { include: { hotel: true } },
        services: { include: { service: true } }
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

    const existingPayment = await prisma.payment.findFirst({
      where: { stripePaymentIntentId: paymentIntentId }
    });

    if (existingPayment) {
      return NextResponse.json(
        { error: 'Payment đã được xử lý trước đó', success: false },
        { status: 400 }
      );
    }
    let customer: { id: number; name: string | null; email: string | null; phone: string | null; };

    console.log(`Updating customer ${customerId} with booking data:`, {
      name: bookingData.customerName,
      email: bookingData.customerEmail,
      phone: bookingData.customerPhone
    });

    try {
      customer = await prisma.customer.update({
        where: { id: customerId },
        data: {
          name: bookingData.customerName || 'Guest Customer',
          email: bookingData.customerEmail || null,
          phone: bookingData.customerPhone || null,
        },
      });
      
      console.log('Customer updated successfully:', {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone
      });

    } catch (updateError: any) {
      console.error('Failed to update customer:', updateError);
      
      if (updateError.code === 'P2025') {
        return NextResponse.json(
          { error: `Customer ID ${customerId} không tồn tại trong hệ thống.`, success: false },
          { status: 404 }
        );
      }
      
      return NextResponse.json(
        { error: 'Lỗi khi cập nhật thông tin khách hàng', success: false },
        { status: 500 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          customerId: customer.id,
          checkInExpected: new Date(checkIn),
          checkOutExpected: new Date(checkOut),
          paymentAmount: paymentAmount,
          paymentMethod: 'card',
          paymentDate: new Date(),
          totalPrice: paymentAmount,
          statusId: 2, 
        },
      });

      console.log('Booking created:', booking.id);

      await tx.bookingDetail.update({
        where: { id: bookingDetailId },
        data: { bookingId: booking.id },
      });

      console.log('Booking detail linked');

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          amount: paymentAmount,
          paymentMethod: 'stripe_card',
          status: 'completed',
          stripePaymentIntentId: paymentIntentId,
          stripeAmount: paymentDetails.amount,
          stripeCurrency: paymentDetails.currency,
          paymentDate: new Date(),
          metadata: JSON.stringify({
            roomType: bookingData.roomType,
            roomPrice: bookingData.roomPrice,
            nights: bookingData.nights,
            hotelName: bookingData.hotelName,
            hotelAddress: bookingData.hotelAddress,
            services: bookingData.services,
            customerName: customer.name,
            customerEmail: customer.email,
            customerPhone: customer.phone,
            stripePaymentMethod: paymentDetails.paymentMethod,
            processedAt: new Date().toISOString(),
          }),
        },
      });

      console.log('Payment record created:', payment.id);

      return { booking, payment };
    });

    const completeBooking = await prisma.booking.findUnique({
      where: { id: result.booking.id },
      include: {
        bookingDetails: {
          include: {
            room: { include: { hotel: true } },
            services: { include: { service: true } },
          },
        },
        customer: true,
        payments: true,
      },
    });

    console.log('Complete booking fetched with customer:', {
      bookingId: completeBooking?.id,
      customerName: completeBooking?.customer?.name,
      customerEmail: completeBooking?.customer?.email
    });

    try {
      await stripe.paymentIntents.update(paymentIntentId, {
        metadata: {
          ...paymentIntent.metadata,
          bookingId: result.booking.id.toString(),
          paymentId: result.payment.id.toString(),
          customerId: customer.id.toString(),
          customerName: customer.name || '',
          customerEmail: customer.email || '',
          processed: 'true',
          processingDate: new Date().toISOString(),
        },
      });
      console.log('Stripe metadata updated');
    } catch (stripeError) {
      console.error(' Error updating Stripe metadata:', stripeError);
    }

    console.log(' Payment confirmation completed successfully:', {
      bookingId: result.booking.id,
      paymentId: result.payment.id,
      paymentAmount,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
    });

    return NextResponse.json({
      success: true,
      booking: completeBooking,
      payment: result.payment,
      paymentDetails: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        paymentMethod: paymentIntent.payment_method,
        stripePaymentIntentId: paymentIntentId,
      },
      message: 'Đặt phòng và thanh toán thành công',
    });

  } catch (error: any) {
    console.error(' Payment confirmation error:', error);

    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          error: 'Dữ liệu liên quan không tồn tại - vui lòng kiểm tra thông tin khách hàng',
          success: false,
          errorType: 'foreign_key_constraint',
          details: error.meta
        },
        { status: 400 }
      );
    }

    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          error: 'Vi phạm unique constraint - có thể payment đã tồn tại',
          success: false,
          errorType: 'duplicate_constraint'
        },
        { status: 400 }
      );
    }

    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          error: 'Record không tìm thấy để update',
          success: false,
          errorType: 'record_not_found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        error: error.message || 'Lỗi khi xác nhận thanh toán',
        success: false,
        errorType: 'general_error'
      },
      { status: 500 }
    );
  }
}