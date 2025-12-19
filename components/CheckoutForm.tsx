/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  useStripe,
  useElements,
  PaymentElement,
  AddressElement,
} from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Shield, CreditCard, CheckCircle, AlertTriangle, User } from 'lucide-react';
import api from '@/lib/api';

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
  services: {
    id: number;
    name: string;
    price: number;
    quantity: number;
  }[];
}

interface CheckoutFormProps {
  bookingDetailId: number;
  amount: number;
  checkIn: string;
  checkOut: string;
  bookingInfo: BookingInfo;
}

export default function CheckoutForm({
  amount,
  bookingInfo,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [customerName, setCustomerName] = useState(bookingInfo.customerName || '');
  const [customerEmail, setCustomerEmail] = useState(bookingInfo.customerEmail || '');
  const [customerPhone, setCustomerPhone] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('error');

  useEffect(() => {
    if (!stripe) return;

    const clientSecret = new URLSearchParams(window.location.search).get(
      'payment_intent_client_secret'
    );

    if (!clientSecret) return;

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      switch (paymentIntent?.status) {
        case 'succeeded':
          setMessage('Thanh toán thành công!');
          setMessageType('success');
          break;
        case 'processing':
          setMessage('Thanh toán đang được xử lý...');
          setMessageType('info');
          break;
        case 'requires_payment_method':
          setMessage('Thanh toán thất bại, vui lòng thử lại với phương thức khác.');
          setMessageType('error');
          break;
        default:
          setMessage('Có lỗi xảy ra trong quá trình thanh toán.');
          setMessageType('error');
          break;
      }
    });
  }, [stripe]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setMessage('Hệ thống thanh toán chưa sẵn sàng. Vui lòng thử lại.');
      setMessageType('error');
      return;
    }

    if (!customerName.trim()) {
      setMessage('Vui lòng nhập họ và tên');
      setMessageType('error');
      return;
    }

    if (!customerEmail.trim()) {
      setMessage('Vui lòng nhập địa chỉ email');
      setMessageType('error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail)) {
      setMessage('Email không hợp lệ. Vui lòng kiểm tra lại.');
      setMessageType('error');
      return;
    }

    setIsLoading(true);
    setMessage('Đang xử lý thanh toán...');
    setMessageType('info');

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message || 'Lỗi khi xử lý thông tin thanh toán');
      }

      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/bookings/success`,
          payment_method_data: {
            billing_details: {
              name: customerName.trim(),       
              email: customerEmail.trim(),     
              ...(customerPhone.trim() && { phone: customerPhone.trim() }), 
            },
          },
        },
        redirect: 'if_required',
      });

      if (error) {
        throw new Error(error.message || 'Thanh toán thất bại');
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        setMessage('Thanh toán thành công! Đang lưu thông tin đặt phòng...');
        setMessageType('success');

        try {
          const confirmResponse = await api.post('/api/bookings/confirm', {
            paymentIntentId: paymentIntent.id,
            bookingDetailId: bookingInfo.bookingDetailId,
            customerId: bookingInfo.customerId,
            checkIn: bookingInfo.checkIn,
            checkOut: bookingInfo.checkOut,
            paymentAmount: bookingInfo.totalPrice,
            bookingData: {
              roomId: bookingInfo.roomId,
              roomType: bookingInfo.roomType,
              roomPrice: bookingInfo.roomPrice,
              nights: bookingInfo.nights,
              hotelName: bookingInfo.hotelName,
              hotelAddress: bookingInfo.hotelAddress,
              customerName: customerName.trim(),      
              customerEmail: customerEmail.trim(),    
              customerPhone: customerPhone.trim() || undefined, 
              services: bookingInfo.services,
            },
            
            paymentDetails: {
              amount: paymentIntent.amount,
              currency: paymentIntent.currency,
              paymentMethod: paymentIntent.payment_method,
              stripePaymentIntentId: paymentIntent.id,
            }
          });

          if (confirmResponse.data.success) {
            setMessage('Đặt phòng thành công! Đang chuyển hướng...');

            const bookingId = confirmResponse.data.booking.id;
            setTimeout(() => {
              router.push(`/bookings/review/${bookingId}`);
            }, 2000);
          } else {
            throw new Error('Thanh toán thành công nhưng có lỗi khi lưu đặt phòng');
          }
        } catch (confirmError: any) {
          console.error('Confirm error:', confirmError);
          const errorMsg = confirmError.response?.data?.error || confirmError.message;
          setMessage(`Thanh toán thành công nhưng có lỗi: ${errorMsg}. Vui lòng liên hệ hỗ trợ.`);
          setMessageType('error');
        }
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setMessage(err.message || 'Có lỗi xảy ra trong quá trình thanh toán');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const paymentElementOptions = {
    layout: 'tabs' as const,
    paymentMethodOrder: ['card', 'apple_pay', 'google_pay'],
    fields: {
      billingDetails: {
        name: 'never' as const,      
        email: 'never' as const,     
        phone: 'never' as const,     
      }
    }
  };

  const addressOptions = {
    mode: 'billing' as const,
    allowedCountries: ['VN'],
    fields: {
      phone: 'never' as const,  
    },
    defaultValues: {
      name: customerName,
      ...(customerEmail && { email: customerEmail }),
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <h3 className="font-bold text-blue-800 mb-3 text-lg">Thông tin đặt phòng</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div><strong>Khách sạn:</strong> {bookingInfo.hotelName}</div>
            <div><strong>Loại phòng:</strong> {bookingInfo.roomType}</div>
            <div><strong>Số đêm:</strong> {bookingInfo.nights} đêm</div>
          </div>
          <div className="space-y-2">
            <div><strong>Check-in:</strong> {new Date(bookingInfo.checkIn).toLocaleDateString('vi-VN')}</div>
            <div><strong>Check-out:</strong> {new Date(bookingInfo.checkOut).toLocaleDateString('vi-VN')}</div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-blue-300">
          <div className="flex justify-between items-center">
            <span className="font-bold text-blue-800">Tổng thanh toán:</span>
            <span className="font-bold text-blue-900 text-xl">
              {bookingInfo.totalPrice.toLocaleString('vi-VN')} VND
            </span>
          </div>
        </div>
      </div>

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-800 text-lg">Thông tin khách hàng</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Vui lòng nhập đầy đủ thông tin để hoàn tất đặt phòng
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName" className="text-sm font-medium">
                Họ và tên <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerEmail" className="text-sm font-medium">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full"
                required
              />
              <p className="text-xs text-gray-500">
                Hóa đơn và xác nhận đặt phòng sẽ được gửi đến email này
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerPhone" className="text-sm font-medium">
                Số điện thoại <span className="text-gray-400">(Tùy chọn)</span>
              </Label>
              <Input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0912345678"
                className="w-full"
              />
              <p className="text-xs text-gray-500">
                Khách sạn có thể liên hệ bạn qua số này nếu cần
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-800 text-lg">Địa chỉ thanh toán</h3>
          </div>
          <AddressElement options={addressOptions} />
        </CardContent>
      </Card>

      <Separator />

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="w-5 h-5 text-gray-600" />
            <h3 className="font-semibold text-gray-800 text-lg">Phương thức thanh toán</h3>
          </div>
          <PaymentElement options={paymentElementOptions} />
        </CardContent>
      </Card>

      {message && (
        <Alert className={
          messageType === 'success'
            ? 'border-green-200 bg-green-50'
            : messageType === 'info'
              ? 'border-blue-200 bg-blue-50'
              : 'border-red-200 bg-red-50'
        }>
          <div className="flex items-center gap-2">
            {messageType === 'success' && <CheckCircle className="h-4 w-4 text-green-600" />}
            {messageType === 'info' && <Shield className="h-4 w-4 text-blue-600" />}
            {messageType === 'error' && <AlertTriangle className="h-4 w-4 text-red-600" />}
            <AlertDescription className={
              messageType === 'success'
                ? 'text-green-800'
                : messageType === 'info'
                  ? 'text-blue-800'
                  : 'text-red-800'
            }>
              {message}
            </AlertDescription>
          </div>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={isLoading || !stripe || !elements}
        className="w-full h-16 text-lg font-bold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-xl"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-3 h-6 w-6 animate-spin" />
            Đang xử lý thanh toán...
          </>
        ) : (
          <>
            Xác nhận thanh toán {amount.toLocaleString('vi-VN')} VND
            <Shield className="ml-3 h-6 w-6" />
          </>
        )}
      </Button>

      <div className="text-center space-y-3">
        <div className="flex justify-center items-center gap-2 text-sm text-gray-600">
          <Shield className="w-4 h-4" />
          <span>Thanh toán được bảo mật bởi Stripe SSL 256-bit</span>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed max-w-lg mx-auto">
          Thông tin thẻ của bạn được mã hóa và bảo vệ an toàn theo chuẩn PCI DSS.
          Chúng tôi không lưu trữ thông tin thẻ trên hệ thống và tất cả giao dịch
          được xử lý qua Stripe - nền tảng thanh toán được tin dùng trên toàn thế giới.
        </p>
        <p className="text-xs text-gray-400">
          Bằng cách thanh toán, bạn đồng ý với{' '}
          <a href="/terms" className="text-blue-600 hover:underline">Điều khoản dịch vụ</a>
          {' '}và{' '}
          <a href="/privacy" className="text-blue-600 hover:underline">Chính sách bảo mật</a>
        </p>
      </div>
    </form>
  );
}