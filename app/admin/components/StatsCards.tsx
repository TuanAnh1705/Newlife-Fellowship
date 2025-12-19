import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  Users,
} from 'lucide-react';

interface StatsCardsProps {
  totalRevenue: number;
  totalTransactions: number;
  successRate: number;
  averageTransaction: number;
}

export default function StatsCards({ 
  totalRevenue, 
  totalTransactions, 
  successRate,
  averageTransaction 
}: StatsCardsProps) {
  const stats = [
    {
      title: 'Tổng doanh thu',
      value: `${totalRevenue.toLocaleString('vi-VN')} VND`,
      icon: DollarSign,
    },
    {
      title: 'Tổng giao dịch',
      value: totalTransactions.toString(),
      icon: CreditCard,
      trend: '+8.2%',
    },
    {
      title: 'Tỷ lệ thành công',
      value: `${successRate}%`,
      icon: TrendingUp,
    },
    {
      title: 'Giá trị TB/GD',
      value: `${Math.round(averageTransaction).toLocaleString('vi-VN')} VND`,
      icon: Users,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="overflow-hidden border-0 shadow-lg">
          <CardHeader className={`bg-gradient-to-br text-black pb-2`}>
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>{stat.title}</span>
              <stat.icon className="h-4 w-4 opacity-70" />
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}