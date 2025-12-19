'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface TransactionStatusChartProps {
  completed: number;
  failed: number;
  pending: number;
}

const COLORS = {
  completed: '#10b981', // green
  failed: '#ef4444', // red
  pending: '#f59e0b', // amber
};

export default function TransactionStatusChart({
  completed,
  failed,
  pending,
}: TransactionStatusChartProps) {
  const chartData = [
    { 
      name: 'Thành công', 
      value: completed,
      fill: COLORS.completed
    },
    { 
      name: 'Thất bại', 
      value: failed,
      fill: COLORS.failed
    },
    { 
      name: 'Chờ xử lý', 
      value: pending,
      fill: COLORS.pending
    },
  ];

  const total = completed + failed + pending;
  const successRate = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold text-sm">{data.name}</p>
          <p className="text-xs text-gray-600">
            Số lượng: <span className="font-medium">{data.value}</span>
          </p>
          <p className="text-xs text-gray-600">
            Tỷ lệ: <span className="font-medium">{percentage}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="col-span-full lg:col-span-1 shadow-lg border-0">
      <CardHeader className="bg-white text-black">
        <CardTitle className="text-lg">Trạng thái giao dịch</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Status Summary */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Giao dịch thành công</p>
                <p className="text-xs text-gray-600">
                  {total > 0 ? ((completed / total) * 100).toFixed(1) : 0}% tổng số
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-green-700">{completed}</p>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium">Giao dịch thất bại</p>
                <p className="text-xs text-gray-600">
                  {total > 0 ? ((failed / total) * 100).toFixed(1) : 0}% tổng số
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-red-700">{failed}</p>
          </div>

          <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-sm font-medium">Chờ xử lý</p>
                <p className="text-xs text-gray-600">
                  {total > 0 ? ((pending / total) * 100).toFixed(1) : 0}% tổng số
                </p>
              </div>
            </div>
            <p className="text-2xl font-bold text-amber-700">{pending}</p>
          </div>

          {/* Success Rate */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Tỷ lệ thành công</p>
              <p className="text-3xl font-bold text-blue-700">{successRate}%</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}