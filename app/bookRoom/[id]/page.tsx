/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CalendarDays, MapPin, Users, Sparkles, ArrowRight, Clock, ArrowLeft, Loader2 } from "lucide-react"
import ServiceSelector, { type ServiceItem } from "../components/AddServiceSelector"
import api from "@/lib/api"
import toast from "react-hot-toast"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"
import Image from "next/image"

// ✅ Cập nhật Interface khớp với dữ liệu từ API details
interface RoomData {
  id: number
  roomType: string
  unitPrice: number
  hotelName: string      // Dữ liệu phẳng từ API mới
  hotelAddress: string   // Dữ liệu phẳng từ API mới
  hotel?: {              // Dự phòng cho logic cũ (nếu có)
    id: number
    name: string
    address: string
  }
}

interface UserInfo {
  id: number
  name: string
  email: string
  customerId: number | null
}

export default function BookRoomPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const checkIn = searchParams.get("checkIn")
  const checkOut = searchParams.get("checkOut")
  const router = useRouter()

  const [room, setRoom] = useState<RoomData | null>(null)
  const [services, setServices] = useState<ServiceItem[]>([])
  const [selectedServices, setSelectedServices] = useState<ServiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [userLoading, setUserLoading] = useState(true)
  const [user, setUser] = useState<UserInfo | null>(null)

  // ✅ Logic xác thực
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get<{ user: UserInfo }>("/api/auth/me")
        setUser(response.data.user)
      } catch (error) {
        toast.error("Vui lòng đăng nhập để đặt phòng")
        router.push(`/login?from=/bookRoom/${id}?checkIn=${checkIn}&checkOut=${checkOut}`)
      } finally {
        setUserLoading(false)
      }
    }
    fetchUser()
  }, [id, checkIn, checkOut, router])

  // ✅ Logic Fetch dữ liệu phòng (Đã sửa gán dữ liệu)
  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await api.get(`/api/rooms/${id}/details`);
        
        // Gán dữ liệu cẩn thận để tránh lỗi undefined
        setRoom({
          ...data.room,
          unitPrice: data.room.finalPrice ?? data.room.unitPrice,
          // Đảm bảo tạo object hotel ảo để không lỗi các dòng code cũ nếu lỡ quên sửa
          hotel: {
            id: 0,
            name: data.room.hotelName,
            address: data.room.hotelAddress
          }
        });

        const { data: servicesData } = await api.get(`/api/services`)
        setServices(servicesData.map((s: any) => ({ ...s, price: Number(s.price ?? 0) })))
      } catch (err) {
        toast.error("Không thể tải thông tin phòng")
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchData()
  }, [id])

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return ""
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      weekday: "long", day: "2-digit", month: "long", year: "numeric",
    })
  }

  const formatShortDate = (dateStr: string | null) => {
    if (!dateStr) return ""
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit", month: "2-digit", year: "numeric",
    })
  }

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }

  // ✅ HÀM QUAN TRỌNG: Truyền tham số đã bao gồm giá giảm
  const handleNext = async () => {
    if (!user || !user.customerId) {
      toast.error("Không tìm thấy thông tin khách hàng")
      return
    }
    if (!checkIn || !checkOut) {
      toast.error("Vui lòng chọn ngày nhận và trả phòng")
      return
    }

    try {
      const nights = calculateNights()
      const roomTotal = (room?.unitPrice ?? 0) * nights
      const servicesTotal = selectedServices.reduce((sum, s) => sum + (s.price ?? 0), 0)
      const totalPrice = roomTotal + servicesTotal

      const { data } = await api.post("/api/bookings/temp", {
        roomId: room?.id,
        services: selectedServices.map((s) => ({ serviceId: s.id, quantity: 1 })),
      })

      const paymentParams = new URLSearchParams({
        checkIn: checkIn,
        checkOut: checkOut,
        totalPrice: totalPrice.toString(),
        roomId: room?.id.toString() || "",
        roomType: room?.roomType || "",
        roomPrice: room?.unitPrice?.toString() || "0",
        nights: nights.toString(),
        hotelName: room?.hotelName || room?.hotel?.name || "", // Fix truy cập dữ liệu
        hotelAddress: room?.hotelAddress || room?.hotel?.address || "", // Fix truy cập dữ liệu
        customerId: user.customerId.toString(),
        customerName: user.name || "",
        ...(user.email && { customerEmail: user.email }),
        services: JSON.stringify(
          selectedServices.map((s) => ({
            id: s.id,
            name: s.serviceName,
            price: s.price,
            quantity: 1,
          }))
        ),
      })

      router.push(`/bookings/payment/${data.bookingDetailId}?${paymentParams.toString()}`)
    } catch (err: any) {
      toast.error("Có lỗi xảy ra khi xử lý đặt phòng")
    }
  }

  if (loading || userLoading || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="h-10 w-10 animate-spin text-black" />
      </div>
    )
  }

  const nights = calculateNights()
  const roomTotal = (room.unitPrice ?? 0) * nights
  const servicesTotal = selectedServices.reduce((sum, s) => sum + (s.price ?? 0), 0)
  const totalPrice = roomTotal + servicesTotal

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar />
      </div>

      <div className="relative h-96 overflow-hidden">
        <Image
          src="/assets/2.jpg"
          alt="Header Background"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white uppercase drop-shadow-lg tracking-tighter">
            Xác nhận đặt phòng
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <Button
            onClick={() => router.push(`/viewRoom/${room.id}`)}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-medium">Quay lại chi tiết phòng</span>
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <Card className="overflow-hidden shadow-sm border border-gray-100 rounded-2xl bg-white">
              <div className="p-6 border-b border-gray-50 flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl font-black text-gray-900 uppercase">
                    {room.roomType}
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-4 mt-3 text-gray-500">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      {/* ✅ Fix: Sử dụng optional chaining và dữ liệu từ API details */}
                      <span className="text-sm font-medium">{room.hotelName || room.hotel?.name}</span>
                    </div>
                    {user && (
                      <div className="flex items-center space-x-1 border-l pl-4 border-gray-200">
                        <Users className="h-4 w-4" />
                        <span className="text-sm font-medium">{user.name || "Khách hàng"}</span>
                      </div>
                    )}
                  </div>
                </div>
                <Badge className="bg-black text-white border-0 px-4 py-1 rounded-full uppercase text-[10px] font-bold tracking-widest">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              </div>

              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Ngày nhận phòng</p>
                    <p className="font-bold text-gray-900 text-lg">{formatDate(checkIn)}</p>
                    <p className="text-xs text-gray-500 font-medium">Sau 14:00</p>
                  </div>
                  <div className="space-y-2 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Ngày trả phòng</p>
                    <p className="font-bold text-gray-900 text-lg">{formatDate(checkOut)}</p>
                    <p className="text-xs text-gray-500 font-medium">Trước 12:00</p>
                  </div>
                </div>

                <Separator className="my-8" />

                <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100">
                  <div className="flex justify-between items-center text-center">
                    <div className="flex-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-2">Lưu trú</p>
                      <p className="text-3xl font-black text-black">{nights} <span className="text-sm font-normal text-gray-400">đêm</span></p>
                    </div>
                    <div className="h-10 w-px bg-gray-200"></div>
                    <div className="flex-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-2">Đơn giá</p>
                      <p className="text-2xl font-black text-black">
                        {(room.unitPrice ?? 0).toLocaleString()} <span className="text-sm font-normal text-gray-400">VND</span>
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden shadow-sm border border-gray-100 rounded-2xl bg-white">
              <div className="p-6 border-b border-gray-50">
                <CardTitle className="text-xl font-bold text-gray-900 uppercase tracking-tight">
                  Dịch vụ bổ sung
                </CardTitle>
              </div>
              <CardContent className="p-8">
                <ServiceSelector services={services} selected={selectedServices} onChange={setSelectedServices} />
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="overflow-hidden shadow-xl border border-gray-100 rounded-2xl bg-white sticky top-24">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <CardTitle className="text-lg text-black font-bold uppercase tracking-tighter">Chi phí dự tính</CardTitle>
              </div>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-sm">Tiền phòng</span>
                    <span className="font-bold text-gray-900">{roomTotal.toLocaleString()} VND</span>
                  </div>

                  {selectedServices.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-dashed border-gray-200">
                      {selectedServices.map((service) => (
                        <div key={service.id} className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">{service.serviceName}</span>
                          <span className="font-semibold text-gray-900">+{service.price.toLocaleString()} VND</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <Separator className="my-6" />

                  <div className="bg-black rounded-2xl p-6 text-white shadow-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-xs opacity-70 uppercase tracking-widest">Tổng thanh toán</span>
                      <span className="text-2xl font-black">
                        {totalPrice.toLocaleString()} VND
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Thời gian</p>
                    <p className="font-bold text-gray-900 text-sm">
                      {formatShortDate(checkIn)} — {formatShortDate(checkOut)}
                    </p>
                  </div>

                  <Button
                    onClick={handleNext}
                    disabled={!user || userLoading}
                    className="w-full h-14 text-sm font-black uppercase tracking-widest bg-black hover:bg-gray-800 text-white transition-all duration-300 rounded-xl disabled:opacity-50"
                    size="lg"
                  >
                    {userLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Xác nhận đặt phòng
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>

                  <p className="text-[10px] text-gray-400 text-center uppercase font-bold leading-relaxed tracking-tighter">
                    Thanh toán bảo mật & Hỗ trợ 24/7
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}