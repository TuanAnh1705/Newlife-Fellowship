/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const paymentMethod = searchParams.get('paymentMethod');
    const status = searchParams.get('status');

    // Build filter conditions
    const where: any = {};

    if (startDate && endDate) {
      where.paymentDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    if (status) {
      where.status = status;
    }

    // Get all payments with filters
    const payments = await prisma.payment.findMany({
      where,
      include: {
        booking: {
          include: {
            customer: true,
            bookingDetails: {
              include: {
                room: {
                  include: {
                    hotel: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        paymentDate: 'desc',
      },
    });

    // Calculate statistics
    const totalRevenue = payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const totalPending = payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const totalCompleted = payments.filter(p => p.status === 'completed').length;
    const totalPendingCount = payments.filter(p => p.status === 'pending').length;
    const totalFailed = payments.filter(p => p.status === 'failed').length;
    const totalRefunded = payments.filter(p => p.status === 'refunded').length;

    // Revenue by payment method
    const revenueByMethod = payments
      .filter(p => p.status === 'completed')
      .reduce((acc: any, payment) => {
        const method = payment.paymentMethod;
        if (!acc[method]) {
          acc[method] = {
            method,
            count: 0,
            revenue: 0,
          };
        }
        acc[method].count += 1;
        acc[method].revenue += Number(payment.amount);
        return acc;
      }, {});

    // Revenue by date (last 30 days)
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const revenueByDate = await prisma.payment.groupBy({
      by: ['paymentDate'],
      where: {
        status: 'completed',
        paymentDate: {
          gte: last30Days,
        },
      },
      _sum: {
        amount: true,
      },
      _count: true,
    });

    // Recent payments
    const recentPayments = payments.slice(0, 10).map(payment => ({
      id: payment.id,
      bookingId: payment.bookingId,
      amount: Number(payment.amount),
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      paymentDate: payment.paymentDate,
      customerName: payment.booking.customer?.name,
      hotelName: payment.booking.bookingDetails[0]?.room?.hotel?.name,
      metadata: payment.metadata ? JSON.parse(payment.metadata) : null,
    }));

    return NextResponse.json({
      success: true,
      statistics: {
        totalRevenue,
        totalPending,
        totalCompleted,
        totalPendingCount,
        totalFailed,
        totalRefunded,
        totalPayments: payments.length,
      },
      revenueByMethod: Object.values(revenueByMethod),
      revenueByDate: revenueByDate.map(item => ({
        date: item.paymentDate,
        revenue: Number(item._sum.amount || 0),
        count: item._count,
      })),
      recentPayments,
    });

  } catch (error: any) {
    console.error('Payment statistics error:', error);

    return NextResponse.json(
      {
        error: error.message || 'Cannot get payment statistics',
        success: false,
      },
      { status: 500 }
    );
  }
}

// Get specific payment details
export async function POST(req: Request) {
  try {
    const { paymentId } = await req.json();

    if (!paymentId) {
      return NextResponse.json(
        { error: 'Missing paymentId', success: false },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            customer: true,
            status: true,
            bookingDetails: {
              include: {
                room: {
                  include: {
                    hotel: true,
                  },
                },
                services: {
                  include: {
                    service: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found', success: false },
        { status: 404 }
      );
    }

    const metadata = payment.metadata ? JSON.parse(payment.metadata) : null;

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        bookingId: payment.bookingId,
        amount: Number(payment.amount),
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        paymentDate: payment.paymentDate,
        stripePaymentIntentId: payment.stripePaymentIntentId,
        stripeAmount: payment.stripeAmount,
        stripeCurrency: payment.stripeCurrency,
        metadata,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
        booking: {
          ...payment.booking,
          customer: payment.booking.customer,
          status: payment.booking.status,
          bookingDetails: payment.booking.bookingDetails,
        },
      },
    });

  } catch (error: any) {
    console.error('Payment details error:', error);

    return NextResponse.json(
      {
        error: error.message || 'Cannot get payment details',
        success: false,
      },
      { status: 500 }
    );
  }
}