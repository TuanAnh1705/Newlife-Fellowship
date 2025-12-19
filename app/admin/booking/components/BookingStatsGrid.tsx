'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils'; // Tiện ích nối class của shadcn

interface HotelStat {
  id: number;
  name: string;
  totalBookings: number;
  image: string;
}

export default function BookingStatsGrid({ hotels, activeHotelId }: { hotels: HotelStat[], activeHotelId: number | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilterHotel = (hotelId: number | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (hotelId) {
      params.set('hotelId', hotelId.toString());
    } else {
      params.delete('hotelId');
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Nút xem tất cả */}
      <Card 
        className={cn("cursor-pointer hover:shadow-md transition-all border-l-4", !activeHotelId ? "border-l-blue-500 bg-blue-50" : "border-l-transparent")}
        onClick={() => handleFilterHotel(null)}
      >
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Tất cả hệ thống</p>
            <h3 className="text-2xl font-bold text-gray-900">{hotels.reduce((a, b) => a + b.totalBookings, 0)}</h3>
            <p className="text-xs text-gray-500">Tổng bookings</p>
          </div>
          <TrendingUp className="h-8 w-8 text-blue-500 opacity-50" />
        </CardContent>
      </Card>

      {/* Danh sách khách sạn */}
      {hotels.map((hotel) => (
        <Card 
          key={hotel.id}
          className={cn(
            "cursor-pointer hover:shadow-md transition-all border-l-4", 
            activeHotelId === hotel.id ? "border-l-indigo-500 bg-indigo-50" : "border-l-transparent"
          )}
          onClick={() => handleFilterHotel(hotel.id)}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-gray-900 truncate" title={hotel.name}>{hotel.name}</p>
              <h3 className="text-2xl font-bold text-indigo-700">{hotel.totalBookings}</h3>
              <p className="text-xs text-gray-500">Bookings</p>
            </div>
            <Building2 className="h-8 w-8 text-gray-400 opacity-50" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}