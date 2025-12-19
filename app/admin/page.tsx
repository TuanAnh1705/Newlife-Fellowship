/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RefreshCw, Filter } from 'lucide-react';
import api from '@/lib/api';
import ExportButton from './components/ExportButton';
import StatsCards from './components/StatsCards';
import PaymentMethodChart from './components/PaymentMethodChart';
import TransactionStatusChart from './components/TransactionStatusChart';
import RevenueChart from './components/RevenueChart';
import RecentTransactionsTable from './components/RecentTransactionsTable';

interface DashboardData {
  overview: {
    totalRevenue: number;
    totalTransactions: number;
    totalBookings: number;
    averageTransaction: number;
  };
  paymentMethods: {
    stripe: {
      count: number;
      amount: number;
      percentage: string;
    };
    banking: {
      count: number;
      amount: number;
      percentage: string;
    };
  };
  status: {
    completed: number;
    failed: number;
    pending: number;
    total: number;
    successRate: string;
  };
  dailyRevenue: Array<{
    date: string;
    revenue: number;
    transactions: number;
    stripeRevenue: number;
    bankingRevenue: number;
  }>;
  recentTransactions: Array<{
    id: number;
    paymentIntentId: string | null;
    amount: number;
    paymentMethod: string;
    status: string;
    paymentDate: Date;
    customerName: string;
    customerEmail: string;
    hotelName: string;
    roomType: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState('7days');
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async (selectedPeriod: string) => {
    try {
      setRefreshing(true);
      const response = await api.get(`/api/stats?period=${selectedPeriod}`);
      
      if (response.data.success) {
        setData(response.data);
        setError(null);
      } else {
        setError('Không thể tải dữ liệu dashboard');
      }
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.error || 'Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(period);
  }, [period]);

  const handleRefresh = () => {
    fetchDashboardData(period);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
          <p className="text-lg text-gray-600">Đang tải dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Có lỗi xảy ra</h2>
            <p className="text-red-600 mb-4">{error || 'Không thể tải dữ liệu dashboard'}</p>
            <Button onClick={() => fetchDashboardData(period)} variant="outline">
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white text-white shadow-xl">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl text-black font-bold mb-2">Thống kê</h1>
              <p className="text-black">
                Tổng quan về giao dịch và doanh thu khách sạn
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-45 bg-white text-gray-900">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Chọn khoảng thời gian" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">7 ngày qua</SelectItem>
                  <SelectItem value="30days">30 ngày qua</SelectItem>
                  <SelectItem value="90days">90 ngày qua</SelectItem>
                  <SelectItem value="year">1 năm qua</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={handleRefresh}
                disabled={refreshing}
                variant="secondary"
                size="icon"
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>

              <ExportButton period={period} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Stats Cards */}
          <StatsCards
            totalRevenue={data.overview.totalRevenue}
            totalTransactions={data.overview.totalTransactions}
            successRate={parseFloat(data.status.successRate)}
            averageTransaction={data.overview.averageTransaction}
          />

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PaymentMethodChart
              stripeCount={data.paymentMethods.stripe.count}
              stripeAmount={data.paymentMethods.stripe.amount}
              bankingCount={data.paymentMethods.banking.count}
              bankingAmount={data.paymentMethods.banking.amount}
            />
            
            <TransactionStatusChart
              completed={data.status.completed}
              failed={data.status.failed}
              pending={data.status.pending}
            />
          </div>

          {/* Revenue Chart */}
          <RevenueChart data={data.dailyRevenue} />

          {/* Recent Transactions Table */}
          <RecentTransactionsTable transactions={data.recentTransactions} />

          {/* Additional Info Footer */}
          <Card className="bg-linear-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="py-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Tổng số đặt phòng</p>
                  <p className="text-3xl font-bold text-blue-700">
                    {data.overview.totalBookings}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Tỷ lệ thanh toán thành công</p>
                  <p className="text-3xl font-bold text-green-700">
                    {data.status.successRate}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Giá trị TB mỗi giao dịch</p>
                  <p className="text-3xl font-bold text-purple-700">
                    {Math.round(data.overview.averageTransaction).toLocaleString('vi-VN')} VND
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}