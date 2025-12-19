/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CreditCard, Smartphone } from 'lucide-react';

interface PaymentMethodChartProps {
  stripeCount: number;
  stripeAmount: number;
  bankingCount: number;
  bankingAmount: number;
}

const COLORS = {
  stripe: '#6366f1', // indigo
  banking: '#10b981', // green
};

export default function PaymentMethodChart({
  stripeCount,
  stripeAmount,
  bankingCount,
  bankingAmount,
}: PaymentMethodChartProps) {
  const chartData = [
    { 
      name: 'Thẻ quốc tế (Stripe)', 
      value: stripeCount,
      amount: stripeAmount,
      color: COLORS.stripe 
    },
    { 
      name: 'QR Banking', 
      value: bankingCount,
      amount: bankingAmount,
      color: COLORS.banking 
    },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold text-sm">{data.name}</p>
          <p className="text-xs text-gray-600">
            Giao dịch: <span className="font-medium">{data.value}</span>
          </p>
          <p className="text-xs text-gray-600">
            Doanh thu: <span className="font-medium">{data.amount.toLocaleString('vi-VN')} VND</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const totalCount = stripeCount + bankingCount;
  const totalAmount = stripeAmount + bankingAmount;

  return (
    <Card className="col-span-full lg:col-span-1 shadow-lg border-0">
      <CardHeader className="bg-white text-black">
        <CardTitle className="text-lg">Phương thức thanh toán</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ percent }) => percent ? `${(percent * 100).toFixed(0)}%` : '0%'}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>

        {/* Summary */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-medium">Thẻ quốc tế</p>
                <p className="text-xs text-gray-600">{stripeCount} giao dịch</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-indigo-700">
                {stripeAmount.toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-gray-500">VND</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">QR Banking</p>
                <p className="text-xs text-gray-600">{bankingCount} giao dịch</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-green-700">
                {bankingAmount.toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-gray-500">VND</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-100 rounded-lg border-2 border-gray-300">
            <div>
              <p className="text-sm font-semibold">Tổng cộng</p>
              <p className="text-xs text-gray-600">{totalCount} giao dịch</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-gray-900">
                {totalAmount.toLocaleString('vi-VN')}
              </p>
              <p className="text-xs text-gray-500">VND</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}