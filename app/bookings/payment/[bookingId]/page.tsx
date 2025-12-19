/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  CreditCard, 
  Shield, 
  MapPin,
  QrCode,
  Loader2
} from 'lucide-react';
import api from '@/lib/api';
import CheckoutForm from '@/components/CheckoutForm';
import QRPaymentForm from '@/components/QRPaymentForm';
import Navbar from '@/components/navBar';
import Footer from '@/components/footer';
import Image from 'next/image';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface BookingInfo {
  bookingDetailId: number;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  roomId: number;
  roomType: string;
  roomPrice: number;
  nights: number;
  hotelName: string;
  hotelAddress: string;
  customerId: number;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  services: {
    id: number;
    name: string;
    price: number;
    quantity: number;
  }[];
}

export default function PaymentPage() {
  const { bookingId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [bookingInfo, setBookingInfo] = useState<BookingInfo | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'qr'>('qr');

  useEffect(() => {
    try {
      const info: BookingInfo = {
        bookingDetailId: parseInt(bookingId as string),
        checkIn: searchParams.get('checkIn') || '',
        checkOut: searchParams.get('checkOut') || '',
        totalPrice: parseInt(searchParams.get('totalPrice') || '0'),
        roomId: parseInt(searchParams.get('roomId') || '0'),
        roomType: searchParams.get('roomType') || '',
        roomPrice: parseInt(searchParams.get('roomPrice') || '0'),
        nights: parseInt(searchParams.get('nights') || '0'),
        hotelName: searchParams.get('hotelName') || '',
        hotelAddress: searchParams.get('hotelAddress') || '',
        customerId: parseInt(searchParams.get('customerId') || '0'),
        customerName: searchParams.get('customerName') || '',
        customerEmail: searchParams.get('customerEmail') || undefined,
        customerPhone: searchParams.get('customerPhone') || undefined,
        services: JSON.parse(searchParams.get('services') || '[]'),
      };

      setBookingInfo(info);
      setLoading(false);
    } catch (err) {
      console.error('Error parsing booking info:', err);
      setError('Thông tin đặt phòng không hợp lệ');
      setLoading(false);
    }
  }, [bookingId, searchParams]);

  useEffect(() => {
    if (!bookingInfo || bookingInfo.totalPrice <= 0 || paymentMethod !== 'stripe') return;
    if (clientSecret) return;

    const createPaymentIntent = async () => {
      try {
        const response = await api.post('/api/stripe/create-intent', {
          amount: bookingInfo.totalPrice,
          bookingDetailId: bookingInfo.bookingDetailId,
          checkIn: bookingInfo.checkIn,
          checkOut: bookingInfo.checkOut,
          currency: 'usd',
          metadata: {
            roomId: bookingInfo.roomId.toString(),
            customerId: bookingInfo.customerId.toString(),
            hotelName: bookingInfo.hotelName,
            nights: bookingInfo.nights.toString(),
          }
        });

        setClientSecret(response.data.clientSecret);
      } catch (err: any) {
        console.error('Error creating payment intent:', err);
        setError('Không thể tạo phiên thanh toán');
      }
    };

    createPaymentIntent();
  }, [bookingInfo, paymentMethod, clientSecret]);

  const formatShortDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="animate-spin h-10 w-10 text-black" />
      </div>
    );
  }

  if (error || !bookingInfo) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-semibold mb-2 text-black">Có lỗi xảy ra</h2>
            <p className="text-red-500 mb-4">{error || 'Không thể tải thông tin thanh toán'}</p>
            <Button onClick={() => router.back()} className="bg-black text-white hover:bg-gray-800">
              Quay lại
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#000000',
      colorBackground: '#ffffff',
      colorText: '#000000',
      borderRadius: '12px',
    },
  };

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      {/* Navbar nổi lên trên header */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar />
      </div>

      {/* Header ảnh giống Contact */}
      <div className="relative h-96 overflow-hidden">
        <Image
          src="/assets/3.jpg" 
          alt="Payment Header"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white uppercase tracking-tighter drop-shadow-md">
            Thanh toán đặt phòng
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* Nút quay lại ở dưới header */}
        <div className="mb-8">
          <Button
            onClick={() => router.back()}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Quay lại</span>
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <Card className="overflow-hidden shadow-sm border border-gray-100 rounded-2xl bg-white">
              <CardHeader className="border-b border-gray-50 bg-gray-50/30">
                <CardTitle className="flex items-center gap-3 text-xl font-black uppercase tracking-tight">
                  <CreditCard className="h-5 w-5" />
                  Phương thức thanh toán
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <Tabs 
                  value={paymentMethod} 
                  onValueChange={(value) => setPaymentMethod(value as 'stripe' | 'qr')}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2 mb-8 bg-gray-100 p-1 rounded-xl">
                    <TabsTrigger 
                      value="qr"
                      className="flex items-center gap-2 font-bold data-[state=active]:bg-black data-[state=active]:text-white transition-all rounded-lg"
                    >
                      <QrCode className="h-4 w-4" />
                      QR BANKING
                    </TabsTrigger>
                    <TabsTrigger 
                      value="stripe"
                      className="flex items-center gap-2 font-bold data-[state=active]:bg-black data-[state=active]:text-white transition-all rounded-lg"
                    >
                      <CreditCard className="h-4 w-4" />
                      THẺ QUỐC TẾ
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="qr" className="space-y-4">
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-4">
                      <p className="text-sm text-gray-600 font-medium">
                        💡 Thanh toán bằng QR Banking từ bất kỳ ngân hàng nào tại Việt Nam
                      </p>
                    </div>
                    <QRPaymentForm
                      bookingDetailId={bookingInfo.bookingDetailId}
                      amount={bookingInfo.totalPrice}
                      checkIn={bookingInfo.checkIn}
                      checkOut={bookingInfo.checkOut}
                      bookingInfo={bookingInfo}
                    />
                  </TabsContent>

                  <TabsContent value="stripe" className="space-y-4">
                    <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-4">
                      <p className="text-sm text-gray-600 font-medium">
                        💳 Thanh toán an toàn bằng thẻ Visa, Mastercard, hoặc JCB
                      </p>
                    </div>
                    {!clientSecret ? (
                      <div className="text-center py-8">
                        <Loader2 className="animate-spin h-8 w-8 text-black mx-auto mb-4" />
                        <p className="text-sm text-gray-400">Đang khởi tạo...</p>
                      </div>
                    ) : (
                      <Elements options={options} stripe={stripePromise}>
                        <CheckoutForm 
                          bookingDetailId={bookingInfo.bookingDetailId}
                          amount={bookingInfo.totalPrice}
                          checkIn={bookingInfo.checkIn}
                          checkOut={bookingInfo.checkOut}
                          bookingInfo={bookingInfo}
                        />
                      </Elements>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <div className="space-y-6 sticky top-24">
              <Card className="overflow-hidden shadow-xl border border-gray-100 rounded-2xl bg-white">
                <CardHeader className="bg-white text-black p-6">
                  <CardTitle className="flex items-center gap-2 text-3xl uppercase font-black tracking-tighter">
                    Tóm tắt đơn hàng
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg">{bookingInfo.hotelName}</h3>
                    <div className="flex items-start gap-2 text-sm text-gray-500 font-medium">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{bookingInfo.hotelAddress}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Loại phòng</p>
                        <p className="font-bold text-sm">{bookingInfo.roomType}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lưu trú</p>
                        <p className="font-bold text-sm">{bookingInfo.nights} đêm</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Check-in</p>
                        <p className="font-bold text-sm">{formatShortDate(bookingInfo.checkIn)}</p>
                      </div>
                      <div className="border-l pl-4 border-gray-200">
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Check-out</p>
                        <p className="font-bold text-sm">{formatShortDate(bookingInfo.checkOut)}</p>
                      </div>
                    </div>
                  </div>

                  {bookingInfo.services.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dịch vụ bổ sung</p>
                      <div className="space-y-2">
                        {bookingInfo.services.map((service) => (
                          <div key={service.id} className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">{service.name}</span>
                            <span className="font-bold">+{service.price.toLocaleString('vi-VN')} VND</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-bold text-gray-400 uppercase">Thành tiền</span>
                      <span className="text-3xl font-black tracking-tighter">
                        {bookingInfo.totalPrice.toLocaleString('vi-VN')} <span className="text-sm font-normal">VND</span>
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-center gap-2 border border-gray-100">
                    <Shield className="w-4 h-4 text-green-600" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600">Thanh toán bảo mật SSL</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}