'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';
import { useState } from 'react';

export default function BookingFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [customerName, setCustomerName] = useState(searchParams.get('customerName') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (customerName) params.set('customerName', customerName);
    else params.delete('customerName');

    if (date) params.set('date', date);
    else params.delete('date');

    router.push(`?${params.toString()}`);
  };

  const clearFilter = () => {
    setCustomerName('');
    setDate('');
    router.push('?'); // Reset hết về mặc định
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-4 items-end">
      <div className="w-full md:w-1/3">
        <label className="text-sm font-medium mb-1 block">Tên khách hàng</label>
        <Input 
          placeholder="Nhập tên khách..." 
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
      </div>
      <div className="w-full md:w-1/4">
        <label className="text-sm font-medium mb-1 block">Ngày Book (Check-in)</label>
        <Input 
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
          <Search className="h-4 w-4 mr-2" /> Lọc
        </Button>
        <Button variant="outline" onClick={clearFilter}>
          <X className="h-4 w-4 mr-2" /> Xóa
        </Button>
      </div>
    </div>
  );
}