/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns'; // Cần cài đặt date-fns hoặc dùng Intl
import { vi } from 'date-fns/locale';

export default function BookingTable({ bookings }: { bookings: any[] }) {
  // Hàm helper để lấy tên phòng và tên khách sạn từ BookingDetails
  const getRoomInfo = (details: any[]) => {
    if (!details || details.length === 0) return { room: 'N/A', hotel: 'N/A' };
    const firstDetail = details[0];
    return {
      room: firstDetail.room?.roomType || 'Unknown Room',
      hotel: firstDetail.room?.hotel?.name || 'Unknown Hotel'
    };
  };

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã Booking</TableHead>
            <TableHead>Khách hàng</TableHead>
            <TableHead>Khách sạn / Phòng</TableHead>
            <TableHead>Ngày Check-in</TableHead>
            <TableHead>Tổng tiền</TableHead>
            <TableHead>Trạng thái</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.length === 0 ? (
             <TableRow>
               <TableCell colSpan={6} className="text-center py-8 text-gray-500">Không tìm thấy booking nào</TableCell>
             </TableRow>
          ) : (
            bookings.map((booking) => {
              const { room, hotel } = getRoomInfo(booking.bookingDetails);
              return (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">#{booking.id}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-semibold">{booking.customer?.name || 'Khách vãng lai'}</span>
                      <span className="text-xs text-gray-500">{booking.customer?.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-blue-700">{hotel}</span>
                      <span className="text-xs text-gray-500">{room}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {booking.checkInExpected 
                      ? format(new Date(booking.checkInExpected), 'dd/MM/yyyy', { locale: vi }) 
                      : 'N/A'}
                  </TableCell>
                  <TableCell className="font-bold">
                    {Number(booking.totalPrice).toLocaleString('vi-VN')} đ
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-gray-100">
                      {booking.status?.statusName || 'Unknown'}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}