/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '7days';

    console.log('Dashboard API called with period:', period);

    // Calculate date range
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(now.getDate() - 90);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    console.log('Date range:', { startDate, endDate: now });

    // Test database connection
    try {
      await prisma.$queryRaw`SELECT 1`;
      console.log('Database connected');
    } catch (dbError: any) {
      console.error(' Database connection failed:', dbError);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Database connection failed',
          details: dbError.message 
        },
        { status: 500 }
      );
    }

    // Get payment statistics with error handling for each query
    let totalRevenue, stripePayments, bankingPayments;
    let completedPayments = 0, failedPayments = 0, pendingPayments = 0;
    let recentTransactions: any[] = [];
    let totalBookings = 0, dailyRevenue = [];
    

    try {
      // Total revenue
      console.log('Fetching total revenue...');
      totalRevenue = await prisma.payment.aggregate({
        where: {
          status: 'completed',
          paymentDate: { gte: startDate }
        },
        _sum: { amount: true },
        _count: true,
      });
      console.log('Total revenue:', totalRevenue);
    } catch (error: any) {
      console.error('Error fetching total revenue:', error);
      totalRevenue = { _sum: { amount: 0 }, _count: 0 };
    }

    try {
      // Stripe payments
      console.log('Fetching stripe payments...');
      stripePayments = await prisma.payment.aggregate({
        where: {
          paymentMethod: 'stripe_card',
          status: 'completed',
          paymentDate: { gte: startDate }
        },
        _sum: { amount: true },
        _count: true,
      });
      console.log('Stripe payments:', stripePayments);
    } catch (error: any) {
      console.error(' Error fetching stripe payments:', error);
      stripePayments = { _sum: { amount: 0 }, _count: 0 };
    }

    try {
      // Banking payments - check for both 'vnpay' and other banking methods
      console.log('Fetching banking payments...');
      bankingPayments = await prisma.payment.aggregate({
        where: {
          OR: [
            { paymentMethod: 'vnpay' },
            { paymentMethod: 'banking' },
            { paymentMethod: 'qr_banking' },
          ],
          status: 'completed',
          paymentDate: { gte: startDate }
        },
        _sum: { amount: true },
        _count: true,
      });
      console.log('Banking payments:', bankingPayments);
    } catch (error: any) {
      console.error('Error fetching banking payments:', error);
      bankingPayments = { _sum: { amount: 0 }, _count: 0 };
    }

    try {
      // Payment status counts
      console.log('Fetching payment counts...');
      const [completed, failed, pending] = await Promise.all([
        prisma.payment.count({
          where: { status: 'completed', paymentDate: { gte: startDate } }
        }),
        prisma.payment.count({
          where: { status: 'failed', paymentDate: { gte: startDate } }
        }),
        prisma.payment.count({
          where: { status: 'pending', paymentDate: { gte: startDate } }
        }),
      ]);
      completedPayments = completed;
      failedPayments = failed;
      pendingPayments = pending;
      console.log('Payment counts:', { completed, failed, pending });
    } catch (error: any) {
      console.error('Error fetching payment counts:', error);
    }

    try {
      // Total bookings
      console.log('Fetching bookings...');
      totalBookings = await prisma.booking.count({
        where: { createdAt: { gte: startDate } }
      });
      console.log('Total bookings:', totalBookings);
    } catch (error: any) {
      console.error(' Error fetching bookings:', error);
    }

    try {
      // Recent transactions
      console.log('Fetching recent transactions...');
      recentTransactions = await prisma.payment.findMany({
        where: {
          paymentDate: { gte: startDate }
        },
        include: {
          booking: {
            include: {
              customer: true,
              bookingDetails: {
                include: {
                  room: {
                    include: {
                      hotel: true
                    }
                  }
                },
                take: 1
              }
            }
          }
        },
        orderBy: {
          paymentDate: 'desc'
        },
        take: 20
      });
      console.log('Recent transactions count:', recentTransactions.length);
    } catch (error: any) {
      console.error('Error fetching recent transactions:', error);
      recentTransactions = [];
    }

    try {
      // Daily revenue - use safer query without raw SQL
      console.log('Fetching daily revenue...');
      const payments = await prisma.payment.findMany({
        where: {
          status: 'completed',
          paymentDate: { gte: startDate }
        },
        select: {
          paymentDate: true,
          amount: true,
          paymentMethod: true
        },
        orderBy: {
          paymentDate: 'desc'
        }
      });

      // Group by date
      const revenueMap = new Map();
      payments.forEach(payment => {
        const date = new Date(payment.paymentDate).toLocaleDateString('vi-VN');
        if (!revenueMap.has(date)) {
          revenueMap.set(date, {
            date,
            revenue: 0,
            transactions: 0,
            stripeRevenue: 0,
            bankingRevenue: 0
          });
        }
        const day = revenueMap.get(date);
        day.revenue += Number(payment.amount);
        day.transactions += 1;
        if (payment.paymentMethod === 'stripe_card') {
          day.stripeRevenue += Number(payment.amount);
        } else {
          day.bankingRevenue += Number(payment.amount);
        }
      });

      dailyRevenue = Array.from(revenueMap.values());
      console.log('Daily revenue entries:', dailyRevenue.length);
    } catch (error: any) {
      console.error('Error fetching daily revenue:', error);
      dailyRevenue = [];
    }

    // Payment method breakdown
    const paymentMethodStats = {
      stripe: {
        count: stripePayments._count || 0,
        amount: Number(stripePayments._sum.amount || 0),
        percentage: totalRevenue._count > 0 
          ? ((stripePayments._count / totalRevenue._count) * 100).toFixed(1)
          : "0"
      },
      banking: {
        count: bankingPayments._count || 0,
        amount: Number(bankingPayments._sum.amount || 0),
        percentage: totalRevenue._count > 0 
          ? ((bankingPayments._count / totalRevenue._count) * 100).toFixed(1)
          : "0"
      }
    };

    // Status breakdown
    const total = completedPayments + failedPayments + pendingPayments;
    const statusStats = {
      completed: completedPayments,
      failed: failedPayments,
      pending: pendingPayments,
      total: total,
      successRate: total > 0
        ? ((completedPayments / total) * 100).toFixed(1)
        : "0"
    };

    // Format recent transactions
    const formattedTransactions = recentTransactions.map((payment: any) => {
      const bookingDetail = payment.booking?.bookingDetails?.[0];
      return {
        id: payment.id,
        paymentIntentId: payment.stripePaymentIntentId,
        amount: Number(payment.amount),
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        paymentDate: payment.paymentDate,
        customerName: payment.booking?.customer?.name || 'N/A',
        customerEmail: payment.booking?.customer?.email || 'N/A',
        hotelName: bookingDetail?.room?.hotel?.name || 'N/A',
        roomType: bookingDetail?.room?.roomType || 'N/A',
      };
    });

    const response = {
      success: true,
      period,
      overview: {
        totalRevenue: Number(totalRevenue._sum.amount || 0),
        totalTransactions: totalRevenue._count || 0,
        totalBookings,
        averageTransaction: totalRevenue._count > 0 
          ? Number(totalRevenue._sum.amount || 0) / totalRevenue._count
          : 0
      },
      paymentMethods: paymentMethodStats,
      status: statusStats,
      dailyRevenue: dailyRevenue,
      recentTransactions: formattedTransactions,
    };

    console.log(' Dashboard data prepared successfully');
    return NextResponse.json(response);

  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    console.error('Error stack:', error.stack);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch dashboard stats',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}