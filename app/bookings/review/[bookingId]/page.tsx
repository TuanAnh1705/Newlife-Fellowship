/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState, use } from "react" // Thêm hook use cho Next.js 15
import { useRouter } from "next/navigation"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import api from "@/lib/api"
import { 
  CheckCircle2, Home, MapPin, Calendar, User, 
  Mail, Phone, CreditCard, Download, FileText, 
  Loader2, AlertCircle
} from "lucide-react"

interface Customer { id: number; name?: string; email?: string; phone?: string; }
interface Hotel { id: number; name: string; address: string; }
interface Room { id: number; roomType: string; price: number; hotel: Hotel; }
interface Service { id: number; name: string; price: number; quantity: number; }
interface Payment { id: number; amount: number; method: string; status: string; date: string; }
interface BookingData {
  id: number; customerId: number; customer: Customer;
  checkInExpected: string; checkOutExpected: string;
  totalPrice: number; paymentAmount: number; paymentMethod: string;
  status: string; statusId: number;
  room?: Room; services: Service[]; payment?: Payment; createdAt: string;
}

export default function ReviewBookingPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = use(params); 
  const router = useRouter()

  const [booking, setBooking] = useState<BookingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!bookingId) return

    const fetchBooking = async () => {
      try {
        const res = await api.get(`/api/bookings/${bookingId}`)
        setBooking(res.data)
      } catch (err: any) {
        console.error('Error fetching booking:', err)
        setError(err.response?.data?.error || "Không thể tải thông tin đơn hàng")
      } finally {
        setLoading(false)
      }
    }

    fetchBooking()
  }, [bookingId])

  // --- Helper Functions ---
  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A'
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: '2-digit', month: '2-digit', year: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
  }

  // --- Render Loading ---
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-gray-500 font-medium">Đang xác thực đơn hàng #{bookingId}...</p>
      </div>
    )
  }

  // --- Render Error ---
  if (error || !booking) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50 p-4">
        <Card className="max-w-md w-full border-red-200 shadow-lg">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="bg-red-100 p-3 rounded-full w-fit mx-auto">
              <AlertCircle className="text-red-600 h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Không tìm thấy đơn hàng</h2>
            <p className="text-gray-500">{error}</p>
            <Button onClick={() => router.push("/")} className="w-full bg-gray-900 text-white hover:bg-gray-800">
              Về trang chủ
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // --- Render Success (Hóa đơn) ---
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 flex justify-center items-start">
      <Card className="max-w-3xl w-full shadow-xl border-t-4 border-t-green-500 animate-in fade-in zoom-in duration-500 bg-white">
        
        {/* Header Section */}
        <div className="bg-green-50 p-8 text-center border-b border-green-100">
          <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-4 ring-8 ring-green-50/50">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-green-800 mb-2">Thanh toán thành công!</h1>
          <p className="text-green-700">Mã đơn hàng: <span className="font-mono font-bold text-lg">#{booking.id}</span></p>
          <p className="text-sm text-green-600 mt-1">Cảm ơn bạn đã tin tưởng dịch vụ của chúng tôi.</p>
        </div>

        <CardContent className="p-6 md:p-8 space-y-8">
          
          {/* Hotel & Room Info */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Home className="h-4 w-4" /> Thông tin lưu trú
              </h3>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div>
                  <p className="font-bold text-lg text-gray-900">{booking.room?.hotel.name}</p>
                  <div className="flex items-start gap-2 text-sm text-gray-500 mt-1">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
                    <span>{booking.room?.hotel.address}</span>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs uppercase">Nhận phòng</p>
                    <p className="font-semibold text-gray-900">{formatDate(booking.checkInExpected)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase">Trả phòng</p>
                    <p className="font-semibold text-gray-900">{formatDate(booking.checkOutExpected)}</p>
                  </div>
                </div>
                <div className="pt-2">
                  <Badge variant="secondary" className="text-blue-700 bg-blue-50 hover:bg-blue-100">
                    {booking.room?.roomType}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <User className="h-4 w-4" /> Thông tin khách hàng
              </h3>
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                    {booking.customer.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{booking.customer.name}</p>
                    <p className="text-xs text-gray-500">Khách đặt phòng</p>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400" /> {booking.customer.email || 'Chưa cập nhật'}
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4 text-gray-400" /> {booking.customer.phone || 'Chưa cập nhật'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <FileText className="h-4 w-4" /> Chi tiết thanh toán
            </h3>
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-gray-50 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm border-b border-gray-200">
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase">Phương thức</p>
                  <div className="flex items-center gap-2 font-medium text-gray-900">
                    <CreditCard className="h-4 w-4 text-blue-600" />
                    {booking.paymentMethod === 'qr_banking' ? 'Chuyển khoản QR' : booking.paymentMethod}
                  </div>
                </div>
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase">Thời gian</p>
                  <p className="font-medium text-gray-900">
                    {booking.payment?.date ? new Date(booking.payment.date).toLocaleString('vi-VN') : 'Vừa xong'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase">Trạng thái</p>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border border-green-200">
                    Đã thanh toán
                  </Badge>
                </div>
              </div>
              
              {/* Bill Details */}
              <div className="p-5 space-y-3 bg-white">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Giá phòng</span>
                  <span className="font-medium">{formatCurrency(booking.room?.price || 0)}</span>
                </div>
                
                {booking.services.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-dashed border-gray-200">
                    <p className="text-sm text-gray-500 font-medium">Dịch vụ thêm:</p>
                    {booking.services.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-sm pl-2 text-gray-600">
                        <span>{s.name} <span className="text-gray-400 text-xs">x{s.quantity}</span></span>
                        <span>{formatCurrency(s.price * s.quantity)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <Separator className="my-2" />
                
                <div className="flex justify-between items-center pt-1">
                  <span className="font-bold text-lg text-gray-900">Tổng thanh toán</span>
                  <span className="font-bold text-2xl text-blue-600">{formatCurrency(booking.totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>

        </CardContent>

        <CardFooter className="bg-gray-50 p-6 flex flex-col md:flex-row gap-3 justify-center border-t border-gray-100 rounded-b-xl">
          <Button 
            onClick={() => window.print()} 
            variant="outline" 
            className="w-full md:w-auto"
          >
            <Download className="mr-2 h-4 w-4" /> In hóa đơn
          </Button>
          <Button 
            onClick={() => router.push("/bookings")} 
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200"
          >
            <Calendar className="mr-2 h-4 w-4" /> Lịch sử đặt phòng
          </Button>
          <Button 
            onClick={() => router.push("/")} 
            variant="ghost" 
            className="w-full md:w-auto hover:bg-gray-200"
          >
            Về trang chủ
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}