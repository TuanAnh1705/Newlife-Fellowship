/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from '@/lib/prisma';
import BookingStatsGrid from './components/BookingStatsGrid';
import BookingFilter from './components/BookingFilter';
import BookingTable from './components/BookingTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// 1. Định nghĩa lại type cho props searchParams là Promise
export default async function BookingAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ 
    hotelId?: string; 
    customerName?: string; 
    date?: string; 
    roomId?: string 
  }>;
}) {
  // await searchParams trước khi sử dụng
  const params = await searchParams;

  // Lấy tất cả khách sạn để hiển thị thống kê tổng quan
  const hotels = await prisma.hotel.findMany({
    include: {
      rooms: {
        include: {
          bookingDetails: {
            include: {
              booking: true,
            },
          },
        },
      },
    },
  });

  const whereClause: any = {};
  
  // Lọc theo khách sạn (Dựa vào room relation)
  if (params.hotelId) {
    whereClause.bookingDetails = {
      some: {
        room: {
          hotelId: parseInt(params.hotelId),
        },
      },
    };
  }

  // Lọc theo tên khách hàng
  if (params.customerName) {
    whereClause.customer = {
      name: {
        contains: params.customerName,
      },
    };
  }

  // Lọc theo ngày (checkInExpected)
  if (params.date) {
    const searchDate = new Date(params.date);
    // Kiểm tra nếu date hợp lệ
    if (!isNaN(searchDate.getTime())) {
        whereClause.checkInExpected = {
        gte: searchDate,
        lt: new Date(searchDate.getTime() + 24 * 60 * 60 * 1000),
        };
    }
  }

  // Lấy dữ liệu Booking chi tiết
  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      customer: true,
      status: true,
      bookingDetails: {
        include: {
          room: {
            include: {
              hotel: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Tính toán nhanh thống kê cho từng khách sạn để truyền vào Grid
  const hotelStats = hotels.map(hotel => {
    const totalBookings = hotel.rooms.reduce((acc, room) => acc + room.bookingDetails.length, 0);
    return {
      id: hotel.id,
      name: hotel.name || 'Unnamed Hotel',
      totalBookings,
      image: hotel.imageUrls ? hotel.imageUrls.split(',')[0] : '',
    };
  });

  return (
    <div className="p-6 space-y-6 bg-white min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Quản lý Booking</h1>
      </div>

      {/* Phần 1: Thống kê theo khách sạn (Nhấn vào để lọc) */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Thống kê theo Khách sạn</h2>
        <BookingStatsGrid 
          hotels={hotelStats} 
          // 4. Sử dụng params.hotelId ở đây
          activeHotelId={params.hotelId ? parseInt(params.hotelId) : null} 
        />
      </section>

      {/* Phần 2: Bộ lọc và Bảng dữ liệu */}
      <Card>
        <CardHeader>
          <CardTitle>Chi tiết giao dịch</CardTitle>
        </CardHeader>
        <CardContent>
          <BookingFilter />
          <div className="mt-6">
            <BookingTable bookings={bookings} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}