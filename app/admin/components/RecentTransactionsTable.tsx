'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  CreditCard,
  Smartphone,
  User,
  Building2
} from 'lucide-react';

interface Transaction {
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
}

interface RecentTransactionsTableProps {
  transactions: Transaction[];
}

export default function RecentTransactionsTable({ transactions }: RecentTransactionsTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Thành công
          </Badge>
        );
      case 'failed':
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
            <XCircle className="h-3 w-3 mr-1" />
            Thất bại
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
            <Clock className="h-3 w-3 mr-1" />
            Chờ xử lý
          </Badge>
        );
      case 'refunded':
        return (
          <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">
            Đã hoàn tiền
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    if (method === 'stripe_card') {
      return (
        <div className="flex items-center gap-2 text-indigo-600">
          <CreditCard className="h-4 w-4" />
          <span className="text-sm">Thẻ quốc tế</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2 text-green-600">
        <Smartphone className="h-4 w-4" />
        <span className="text-sm">QR Banking</span>
      </div>
    );
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="col-span-full shadow-lg border-0">
      <CardHeader className="bg-white text-black">
        <CardTitle className="text-lg">Giao dịch gần đây</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-white">
                <TableHead className="font-semibold">Mã GD</TableHead>
                <TableHead className="font-semibold">Khách hàng</TableHead>
                <TableHead className="font-semibold">Khách sạn</TableHead>
                <TableHead className="font-semibold">Phương thức</TableHead>
                <TableHead className="font-semibold">Số tiền</TableHead>
                <TableHead className="font-semibold">Trạng thái</TableHead>
                <TableHead className="font-semibold">Thời gian</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Chưa có giao dịch nào
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow 
                    key={transaction.id}
                    className="hover:bg-blue-50 transition-colors"
                  >
                    <TableCell className="font-mono text-xs">
                      <div className="flex flex-col">
                        <span className="font-semibold">#{transaction.id}</span>
                        {transaction.paymentIntentId && (
                          <span className="text-gray-500 text-[10px]">
                            {transaction.paymentIntentId.substring(0, 12)}...
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <User className="h-4 w-4 text-gray-400 mt-1" />
                        <div>
                          <div className="font-medium text-sm">{transaction.customerName}</div>
                          <div className="text-xs text-gray-500">{transaction.customerEmail}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 text-gray-400 mt-1" />
                        <div>
                          <div className="font-medium text-sm">{transaction.hotelName}</div>
                          <div className="text-xs text-gray-500">{transaction.roomType}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getPaymentMethodIcon(transaction.paymentMethod)}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-blue-700">
                        {transaction.amount.toLocaleString('vi-VN')}
                      </div>
                      <div className="text-xs text-gray-500">VND</div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(transaction.status)}
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">
                      {formatDate(transaction.paymentDate)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination or Load More could go here */}
        {transactions.length > 0 && (
          <div className="p-4 border-t bg-white text-center">
            <p className="text-sm text-gray-600">
              Hiển thị {transactions.length} giao dịch gần nhất
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}