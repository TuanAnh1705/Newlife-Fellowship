/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  TrendingUp,
  Calendar,
  CreditCard,
  QrCode,
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface PaymentStats {
  totalRevenue: number;
  totalPending: number;
  totalCompleted: number;
  totalPendingCount: number;
  totalFailed: number;
  totalRefunded: number;
  totalPayments: number;
}

interface RevenueByMethod {
  method: string;
  count: number;
  revenue: number;
}

interface RecentPayment {
  id: number;
  bookingId: number;
  amount: number;
  paymentMethod: string;
  status: string;
  paymentDate: string;
  customerName?: string;
  hotelName?: string;
  metadata?: any;
}

export default function PaymentDashboard() {
  
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [revenueByMethod, setRevenueByMethod] = useState<RevenueByMethod[]>([]);
  const [recentPayments, setRecentPayments] = useState<RecentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    paymentMethod: 'all',
    status: 'all',
    dateRange: '30',
  });

  useEffect(() => {
    fetchPaymentStats();
  }, [filters]);

  const fetchPaymentStats = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (filters.paymentMethod !== 'all') {
        params.append('paymentMethod', filters.paymentMethod);
      }
      
      if (filters.status !== 'all') {
        params.append('status', filters.status);
      }
      
      if (filters.dateRange !== 'all') {
        const days = parseInt(filters.dateRange);
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        
        params.append('startDate', startDate.toISOString());
        params.append('endDate', endDate.toISOString());
      }

      const response = await api.get(`/api/payment/statistics?${params.toString()}`);
      
      setStats(response.data.statistics);
      setRevenueByMethod(response.data.revenueByMethod);
      setRecentPayments(response.data.recentPayments);
      
    } catch (error: any) {
      console.error('Error fetching payment stats:', error);
      toast.error("không thể tải thống kê thanh toán")
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    };
    
    const labels = {
      completed: 'Hoàn thành',
      pending: 'Chờ xử lý',
      failed: 'Thất bại',
      refunded: 'Hoàn tiền',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getPaymentMethodIcon = (method: string) => {
    if (method === 'stripe_card' || method === 'card') {
      return <CreditCard className="h-4 w-4" />;
    }
    if (method === 'qr_banking') {
      return <QrCode className="h-4 w-4" />;
    }
    return <DollarSign className="h-4 w-4" />;
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: any = {
      stripe_card: 'Thẻ quốc tế',
      qr_banking: 'QR Banking',
      card: 'Thẻ',
      cash: 'Tiền mặt',
      vnpay: 'VNPay',
    };
    return labels[method] || method;
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Thống kê thanh toán</h1>
          <p className="text-gray-500 mt-1">Quản lý và theo dõi các giao dịch</p>
        </div>
        
        <Button
          onClick={fetchPaymentStats}
          disabled={loading}
          variant="outline"
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Làm mới
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Phương thức</label>
              <Select
                value={filters.paymentMethod}
                onValueChange={(value) => setFilters({ ...filters, paymentMethod: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="stripe_card">Thẻ quốc tế</SelectItem>
                  <SelectItem value="qr_banking">QR Banking</SelectItem>
                  <SelectItem value="cash">Tiền mặt</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Trạng thái</label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters({ ...filters, status: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="completed">Hoàn thành</SelectItem>
                  <SelectItem value="pending">Chờ xử lý</SelectItem>
                  <SelectItem value="failed">Thất bại</SelectItem>
                  <SelectItem value="refunded">Hoàn tiền</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Thời gian</label>
              <Select
                value={filters.dateRange}
                onValueChange={(value) => setFilters({ ...filters, dateRange: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="30 ngày" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 ngày qua</SelectItem>
                  <SelectItem value="30">30 ngày qua</SelectItem>
                  <SelectItem value="90">90 ngày qua</SelectItem>
                  <SelectItem value="all">Tất cả</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Tổng doanh thu
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.totalRevenue.toLocaleString('vi-VN')} VND
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalCompleted} giao dịch thành công
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Chờ xử lý
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.totalPending.toLocaleString('vi-VN')} VND
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalPendingCount} giao dịch đang chờ
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Thành công
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.totalCompleted}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Giao dịch hoàn thành
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Thất bại
              </CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {stats.totalFailed}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Giao dịch thất bại
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Revenue by Payment Method */}
      {revenueByMethod.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu theo phương thức thanh toán</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueByMethod.map((item) => (
                <div key={item.method} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getPaymentMethodIcon(item.method)}
                    <div>
                      <p className="font-medium">{getPaymentMethodLabel(item.method)}</p>
                      <p className="text-sm text-gray-500">{item.count} giao dịch</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">
                      {item.revenue.toLocaleString('vi-VN')} VND
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Giao dịch gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã GD</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Khách sạn</TableHead>
                <TableHead>Phương thức</TableHead>
                <TableHead>Số tiền</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-mono text-sm">
                    #{payment.id}
                  </TableCell>
                  <TableCell>{payment.customerName || 'N/A'}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {payment.hotelName || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getPaymentMethodIcon(payment.paymentMethod)}
                      <span className="text-sm">
                        {getPaymentMethodLabel(payment.paymentMethod)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {payment.amount.toLocaleString('vi-VN')} VND
                  </TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell className="text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(payment.paymentDate).toLocaleDateString('vi-VN')}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}