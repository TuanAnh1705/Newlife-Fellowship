/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from '@/lib/prisma';
import { normalizePrismaData } from '@/lib/utils'; // Import hàm normalize
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCog, Mail, Phone, CalendarDays } from 'lucide-react';
import CustomerDetailSheet from './components/CustomerDetailSheet';

export default async function CustomerAdminPage() {
  // Fetch dữ liệu từ DB
  const rawCustomers = await prisma.customer.findMany({
    include: {
      User: true, // Lấy tài khoản user liên kết
      bookings: {
        take: 10, // Giới hạn 10 booking gần nhất
        orderBy: { createdAt: 'desc' },
        include: {
          status: true,
          bookingDetails: {
            include: {
              room: {
                include: {
                  hotel: true // Để lấy tên khách sạn
                }
              }
            }
          }
        }
      },
      activityLogs: {
        take: 20, // Giới hạn log
        orderBy: { logDate: 'desc' }
      },
      reviews: {
        take: 5,
        orderBy: { reviewDate: 'desc' },
        include: { hotel: true }
      },
      _count: {
        select: { bookings: true }
      }
    },
    orderBy: {
      id: 'desc'
    }
  });

  // Chuẩn hóa dữ liệu (Decimal -> Number) để tránh lỗi Serialization
  const customers = normalizePrismaData(rawCustomers);

  return (
    <div className="p-6 space-y-6 bg-white min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Quản lý Khách hàng</h1>
        <div className="text-sm text-gray-500">
          Tổng số: <span className="font-bold text-black">{customers.length}</span> khách hàng
        </div>
      </div>

      <Card className="border-none shadow-md">
        <CardHeader className="bg-white border-b">
          <CardTitle>Danh sách khách hàng</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="w-20">Avatar</TableHead>
                <TableHead>Thông tin cá nhân</TableHead>
                <TableHead>Tài khoản Hệ thống</TableHead>
                <TableHead>Thống kê</TableHead>
                <TableHead className="text-right pr-6">Hành động</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white">
              {customers.map((cust: any) => {
                const linkedUser = cust.User && cust.User.length > 0 ? cust.User[0] : null;

                return (
                  <TableRow key={cust.id} className="hover:bg-blue-50/50 transition-colors">
                    <TableCell>
                      <Avatar className="h-10 w-10 border border-gray-200">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
                          {cust.name ? cust.name.substring(0, 2).toUpperCase() : 'KH'}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-gray-900">{cust.name || 'Chưa đặt tên'}</span>
                        <div className="flex items-center text-xs text-gray-500 gap-2">
                          <Mail className="w-3 h-3" /> 
                          <span className="truncate max-w-37.5">{cust.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 gap-2">
                          <Phone className="w-3 h-3" /> 
                          <span>{cust.phone || 'N/A'}</span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {linkedUser ? (
                        <div className="flex flex-col items-start gap-1">
                           <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-normal">
                             <UserCog className="w-3 h-3 mr-1" /> Đã liên kết
                           </Badge>
                           <span className="text-[10px] text-gray-400 font-mono">
                             Role: {linkedUser.role}
                           </span>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-gray-400 bg-gray-50 border-gray-200 font-normal">
                          Khách vãng lai
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-50 p-1.5 rounded-md text-blue-600">
                          <CalendarDays className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900">{cust._count?.bookings || 0}</span>
                          <span className="text-[10px] text-gray-500 uppercase">Bookings</span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-right pr-6">
                      {/* Component Sheet chi tiết */}
                      <CustomerDetailSheet customer={cust} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}