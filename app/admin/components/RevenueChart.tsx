/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { TrendingUp } from 'lucide-react';

interface DailyRevenueData {
  date: string;
  revenue: number;
  transactions: number;
  stripeRevenue: number;
  bankingRevenue: number;
}

interface RevenueChartProps {
  data: DailyRevenueData[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-xl border-2 border-blue-200">
          <p className="font-semibold text-sm mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: <span className="font-medium">
                {typeof entry.value === 'number' && entry.name.includes('Doanh thu')
                  ? `${entry.value.toLocaleString('vi-VN')} VND`
                  : entry.value}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calculate totals
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalTransactions = data.reduce((sum, item) => sum + item.transactions, 0);
  const averageDaily = data.length > 0 ? totalRevenue / data.length : 0;

  return (
    <Card className="col-span-full shadow-lg border-0">
      <CardHeader className="bg-white text-black">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Biểu đồ doanh thu theo ngày
          </CardTitle>
          <div className="text-right">
            <p className="text-xs opacity-90">Tổng doanh thu</p>
            <p className="text-lg font-bold">{totalRevenue.toLocaleString('vi-VN')} VND</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600 mb-1">Tổng giao dịch</p>
            <p className="text-2xl font-bold text-blue-700">{totalTransactions}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
            <p className="text-xs text-gray-600 mb-1">TB mỗi ngày</p>
            <p className="text-2xl font-bold text-green-700">
              {Math.round(averageDaily).toLocaleString('vi-VN')}
            </p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-200">
            <p className="text-xs text-gray-600 mb-1">Số ngày</p>
            <p className="text-2xl font-bold text-purple-700">{data.length}</p>
          </div>
        </div>

        {/* Area Chart */}
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorStripe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorBanking" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorRevenue)"
              name="Doanh thu tổng"
            />
            <Area 
              type="monotone" 
              dataKey="stripeRevenue" 
              stroke="#6366f1" 
              fillOpacity={1} 
              fill="url(#colorStripe)"
              name="Doanh thu Stripe"
            />
            <Area 
              type="monotone" 
              dataKey="bankingRevenue" 
              stroke="#10b981" 
              fillOpacity={1} 
              fill="url(#colorBanking)"
              name="Doanh thu Banking"
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* Transaction Line Chart */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold mb-4 text-gray-700">Số lượng giao dịch</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="transactions" 
                stroke="#f59e0b" 
                strokeWidth={2}
                name="Số giao dịch"
                dot={{ fill: '#f59e0b', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}