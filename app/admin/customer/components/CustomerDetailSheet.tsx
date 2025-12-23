/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  User, Phone, Mail, MapPin, 
  ShieldAlert
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface CustomerDetailProps {
  customer: any; 
}

export default function CustomerDetailSheet({ customer }: CustomerDetailProps) {
  
  // ✅ Hàm format ngày an toàn cho cả Client và Server
  const formatDate = (date: Date | string | null) => {
    if (!date) return 'N/A';
    try {
      return format(new Date(date), 'dd/MM/yyyy HH:mm', { locale: vi });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      return 'N/A';
    }
  };

  const formatCurrency = (amount: any) => {
    const value = Number(amount || 0);
    return value.toLocaleString('vi-VN') + ' đ';
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-800 hover:bg-blue-50">
          Chi tiết & Hành động
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-150 overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-xl">
            <User className="h-5 w-5 text-blue-600" />
            {customer.name || 'Khách hàng ẩn danh'}
          </SheetTitle>
          <SheetDescription>
            Mã KH: #{customer.id}
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="bookings">Lịch sử Book</TabsTrigger>
            <TabsTrigger value="activity">Nhật ký HĐ</TabsTrigger>
          </TabsList>

          {/* TAB 1: TỔNG QUAN */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            <div className="bg-slate-50 p-4 rounded-lg space-y-3">
              <h3 className="font-semibold text-sm text-gray-500 uppercase">Thông tin liên hệ</h3>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="break-all">{customer.email || 'Chưa cập nhật'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{customer.phone || 'Chưa cập nhật'}</span>
              </div>
              {customer.User && customer.User.length > 0 && (
                <div className="flex items-center gap-3 text-sm">
                  <ShieldAlert className="h-4 w-4 text-gray-400" />
                  <span>Role: <Badge variant="outline">{customer.User[0].role}</Badge></span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-white rounded border shadow-sm">
                  <div className="text-2xl font-bold text-blue-600">{customer.bookings?.length || 0}</div>
                  <div className="text-xs text-gray-500">Tổng Booking</div>
                </div>
                <div className="text-center p-3 bg-white rounded border shadow-sm">
                  <div className="text-2xl font-bold text-amber-600">{customer.reviews?.length || 0}</div>
                  <div className="text-xs text-gray-500">Đánh giá</div>
                </div>
            </div>
          </TabsContent>

          {/* TAB 2: BOOKINGS */}
          <TabsContent value="bookings" className="mt-4">
            <ScrollArea className="h-[65vh] pr-4">
              <div className="space-y-4">
                {(!customer.bookings || customer.bookings.length === 0) ? (
                  <div className="text-center text-gray-500 py-8">Chưa có dữ liệu</div>
                ) : (
                  customer.bookings.map((booking: any) => {
                    const hotelName = booking.bookingDetails?.[0]?.room?.hotel?.name || 'Khách sạn ?';
                    return (
                      <div key={booking.id} className="border rounded-lg p-3 hover:bg-slate-50 transition">
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-sm flex items-center gap-1 truncate">
                              <MapPin className="h-3 w-3 shrink-0 text-gray-400" /> {hotelName}
                            </div>
                            <div className="text-xs text-gray-500">#{booking.id} • {formatDate(booking.createdAt)}</div>
                          </div>
                          <Badge variant="secondary" className="shrink-0">{booking.status?.statusName || 'N/A'}</Badge>
                        </div>
                        <div className="flex justify-between text-sm font-medium">
                          <span className="text-gray-500">Tổng tiền:</span>
                          <span className="text-green-700">{formatCurrency(booking.totalPrice)}</span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* TAB 3: LOGS */}
          <TabsContent value="activity" className="mt-4">
            <ScrollArea className="h-[65vh] pr-4">
              <div className="space-y-6 pl-2 border-l-2 border-gray-100 ml-2">
                {(!customer.activityLogs || customer.activityLogs.length === 0) ? (
                  <div className="text-center text-gray-500 py-8">Không có hoạt động</div>
                ) : (
                  customer.activityLogs.map((log: any) => (
                    <div key={log.id} className="relative pl-6 pb-2">
                      <div className="absolute -left-2.25 top-1 h-4 w-4 rounded-full bg-gray-200 border-2 border-white" />
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-400 font-mono mb-1">{formatDate(log.logDate)}</span>
                        <span className="text-sm font-medium text-gray-800">{log.action}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}