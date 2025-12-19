/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '7days';
    const type = searchParams.get('type') || 'summary'; // summary, transactions, detailed

    console.log('📊 Excel export requested:', { period, type });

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

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Summary
    const summaryData = await generateSummaryData(startDate);
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    
    // Set column widths
    summarySheet['!cols'] = [
      { wch: 30 }, // Metric name
      { wch: 20 }, // Value
      { wch: 15 }, // Change
    ];
    
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Tổng quan');

    // Sheet 2: Payment Methods
    const paymentMethodsData = await generatePaymentMethodsData(startDate);
    const paymentMethodsSheet = XLSX.utils.json_to_sheet(paymentMethodsData);
    paymentMethodsSheet['!cols'] = [
      { wch: 25 },
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
    ];
    XLSX.utils.book_append_sheet(workbook, paymentMethodsSheet, 'Phương thức thanh toán');

    // Sheet 3: Daily Revenue
    const dailyRevenueData = await generateDailyRevenueData(startDate);
    const dailyRevenueSheet = XLSX.utils.json_to_sheet(dailyRevenueData);
    dailyRevenueSheet['!cols'] = [
      { wch: 15 },
      { wch: 20 },
      { wch: 15 },
      { wch: 20 },
      { wch: 20 },
    ];
    XLSX.utils.book_append_sheet(workbook, dailyRevenueSheet, 'Doanh thu theo ngày');

    // Sheet 4: Transactions (if requested)
    if (type === 'detailed' || type === 'transactions') {
      const transactionsData = await generateTransactionsData(startDate);
      const transactionsSheet = XLSX.utils.json_to_sheet(transactionsData);
      transactionsSheet['!cols'] = [
        { wch: 10 },  // ID
        { wch: 25 },  // Customer
        { wch: 20 },  // Email
        { wch: 30 },  // Hotel
        { wch: 20 },  // Room
        { wch: 20 },  // Payment Method
        { wch: 18 },  // Amount
        { wch: 15 },  // Status
        { wch: 20 },  // Date
      ];
      XLSX.utils.book_append_sheet(workbook, transactionsSheet, 'Giao dịch chi tiết');
    }

    // Sheet 5: Status Breakdown
    const statusData = await generateStatusData(startDate);
    const statusSheet = XLSX.utils.json_to_sheet(statusData);
    statusSheet['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
    ];
    XLSX.utils.book_append_sheet(workbook, statusSheet, 'Trạng thái giao dịch');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Generate filename
    const periodLabel = {
      '7days': '7-ngay',
      '30days': '30-ngay',
      '90days': '90-ngay',
      'year': '1-nam'
    }[period] || period;
    
    const filename = `bao-cao-thanh-toan-${periodLabel}-${new Date().toISOString().split('T')[0]}.xlsx`;

    // Return Excel file
    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error: any) {
    console.error('Excel export error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to export Excel' 
      },
      { status: 500 }
    );
  }
}

// Helper functions to generate data for each sheet

async function generateSummaryData(startDate: Date) {
  const [totalRevenue, completedPayments, totalBookings] = await Promise.all([
    prisma.payment.aggregate({
      where: { status: 'completed', paymentDate: { gte: startDate } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.count({
      where: { status: 'completed', paymentDate: { gte: startDate } }
    }),
    prisma.booking.count({
      where: { createdAt: { gte: startDate } }
    }),
  ]);

  const avgTransaction = totalRevenue._count > 0 
    ? Number(totalRevenue._sum.amount || 0) / totalRevenue._count 
    : 0;

  const totalPayments = await prisma.payment.count({
    where: { paymentDate: { gte: startDate } }
  });

  const successRate = totalPayments > 0 
    ? ((completedPayments / totalPayments) * 100).toFixed(1) 
    : 0;

  return [
    { 
      'Chỉ số': 'Tổng doanh thu', 
      'Giá trị': `${Number(totalRevenue._sum.amount || 0).toLocaleString('vi-VN')} VND`,
      'Ghi chú': 'Tổng số tiền từ giao dịch thành công'
    },
    { 
      'Chỉ số': 'Tổng số giao dịch', 
      'Giá trị': totalRevenue._count.toString(),
      'Ghi chú': 'Số lượng giao dịch trong kỳ'
    },
    { 
      'Chỉ số': 'Tổng số đặt phòng', 
      'Giá trị': totalBookings.toString(),
      'Ghi chú': 'Số lượng booking được tạo'
    },
    { 
      'Chỉ số': 'Giá trị TB/Giao dịch', 
      'Giá trị': `${Math.round(avgTransaction).toLocaleString('vi-VN')} VND`,
      'Ghi chú': 'Giá trị trung bình mỗi giao dịch'
    },
    { 
      'Chỉ số': 'Tỷ lệ thành công', 
      'Giá trị': `${successRate}%`,
      'Ghi chú': 'Tỷ lệ giao dịch thành công trên tổng số'
    },
  ];
}

async function generatePaymentMethodsData(startDate: Date) {
  const [stripe, banking, total] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        paymentMethod: 'stripe_card',
        status: 'completed',
        paymentDate: { gte: startDate }
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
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
    }),
    prisma.payment.aggregate({
      where: {
        status: 'completed',
        paymentDate: { gte: startDate }
      },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  const stripePercentage = total._count > 0 
    ? ((stripe._count / total._count) * 100).toFixed(1) 
    : '0';
  
  const bankingPercentage = total._count > 0 
    ? ((banking._count / total._count) * 100).toFixed(1) 
    : '0';

  return [
    {
      'Phương thức': 'Thẻ quốc tế (Stripe)',
      'Số giao dịch': stripe._count,
      'Tổng tiền (VND)': Number(stripe._sum.amount || 0).toLocaleString('vi-VN'),
      'Tỷ lệ': `${stripePercentage}%`,
    },
    {
      'Phương thức': 'QR Banking / Chuyển khoản',
      'Số giao dịch': banking._count,
      'Tổng tiền (VND)': Number(banking._sum.amount || 0).toLocaleString('vi-VN'),
      'Tỷ lệ': `${bankingPercentage}%`,
    },
    {
      'Phương thức': 'TỔNG CỘNG',
      'Số giao dịch': total._count,
      'Tổng tiền (VND)': Number(total._sum.amount || 0).toLocaleString('vi-VN'),
      'Tỷ lệ': '100%',
    },
  ];
}

async function generateDailyRevenueData(startDate: Date) {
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
      paymentDate: 'asc'
    }
  });

  const revenueMap = new Map<string, any>();
  payments.forEach(payment => {
    const date = new Date(payment.paymentDate).toLocaleDateString('vi-VN');
    if (!revenueMap.has(date)) {
      revenueMap.set(date, {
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

  return Array.from(revenueMap.entries()).map(([date, data]) => ({
    'Ngày': date,
    'Doanh thu (VND)': data.revenue.toLocaleString('vi-VN'),
    'Số giao dịch': data.transactions,
    'Doanh thu Stripe (VND)': data.stripeRevenue.toLocaleString('vi-VN'),
    'Doanh thu Banking (VND)': data.bankingRevenue.toLocaleString('vi-VN'),
  }));
}

async function generateTransactionsData(startDate: Date) {
  const transactions = await prisma.payment.findMany({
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
    take: 1000 // Limit to prevent huge files
  });

  return transactions.map(payment => {
    const bookingDetail = payment.booking?.bookingDetails?.[0];
    return {
      'ID': payment.id,
      'Khách hàng': payment.booking?.customer?.name || 'N/A',
      'Email': payment.booking?.customer?.email || 'N/A',
      'Khách sạn': bookingDetail?.room?.hotel?.name || 'N/A',
      'Loại phòng': bookingDetail?.room?.roomType || 'N/A',
      'Phương thức': payment.paymentMethod === 'stripe_card' ? 'Thẻ quốc tế' : 'QR Banking',
      'Số tiền (VND)': Number(payment.amount).toLocaleString('vi-VN'),
      'Trạng thái': payment.status === 'completed' ? 'Thành công' : 
                    payment.status === 'failed' ? 'Thất bại' : 'Chờ xử lý',
      'Ngày thanh toán': new Date(payment.paymentDate).toLocaleString('vi-VN'),
    };
  });
}

async function generateStatusData(startDate: Date) {
  const [completed, failed, pending, total] = await Promise.all([
    prisma.payment.count({
      where: { status: 'completed', paymentDate: { gte: startDate } }
    }),
    prisma.payment.count({
      where: { status: 'failed', paymentDate: { gte: startDate } }
    }),
    prisma.payment.count({
      where: { status: 'pending', paymentDate: { gte: startDate } }
    }),
    prisma.payment.count({
      where: { paymentDate: { gte: startDate } }
    }),
  ]);

  return [
    {
      'Trạng thái': 'Thành công',
      'Số lượng': completed,
      'Tỷ lệ': total > 0 ? `${((completed / total) * 100).toFixed(1)}%` : '0%',
    },
    {
      'Trạng thái': 'Thất bại',
      'Số lượng': failed,
      'Tỷ lệ': total > 0 ? `${((failed / total) * 100).toFixed(1)}%` : '0%',
    },
    {
      'Trạng thái': 'Chờ xử lý',
      'Số lượng': pending,
      'Tỷ lệ': total > 0 ? `${((pending / total) * 100).toFixed(1)}%` : '0%',
    },
    {
      'Trạng thái': 'TỔNG CỘNG',
      'Số lượng': total,
      'Tỷ lệ': '100%',
    },
  ];
}