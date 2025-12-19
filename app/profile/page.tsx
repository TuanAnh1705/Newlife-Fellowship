/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { useRouter } from "next/navigation"
import {
  Mail, Phone, Calendar, MapPin,
  CreditCard, ShieldCheck, History, Star, LogOut, Loader2
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import Navbar from "@/components/navBar"

interface ProfileData {
  profile: {
    name: string
    email: string
    phone: string
    joinDate: string
  }
  stats: {
    totalBookings: number
    totalSpent: number
    totalReviews: number
    totalFavorites: number
    visitedHotels: number
  }
  chartData: { name: string; total: number }[]
  bookings: any[]
  reviews: any[]
}

export default function ProfilePage() {
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/api/profile")
        setData(res.data)
      } catch (error: any) {
        if (error.response?.status === 401) {
          router.push("/login")
        }
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [router])

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout")
      router.push("/login")
    } catch (error) {
      console.error("Logout failed", error)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700'
      case 'Confirmed': return 'bg-blue-100 text-blue-700'
      case 'Cancelled': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="min-h-screen bg-white pb-20 md:mt-20">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">

        {/* 1. Header Profile Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 border-none shadow-lg bg-linear-to-br from-white to-blue-50/50">
            <CardContent className="pt-6 flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 border-4 border-white shadow-md mb-4">
                <AvatarImage src="" />
                <AvatarFallback className="bg-blue-600 text-white text-2xl font-bold">
                  {data.profile.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <h2 className="text-2xl font-bold text-gray-900">{data.profile.name}</h2>
              <p className="text-sm text-gray-500 mb-6">Thành viên từ {format(new Date(data.profile.joinDate), 'MM/yyyy')}</p>

              <div className="w-full space-y-3 text-left px-4">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Mail className="w-4 h-4 text-blue-500" />
                  <span className="truncate">{data.profile.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Phone className="w-4 h-4 text-blue-500" />
                  <span>{data.profile.phone || "Chưa cập nhật SĐT"}</span>
                </div>
              </div>

              <div className="mt-8 w-full px-4 flex-row">
                <Button variant="destructive" className="w-full md:mt-5" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" /> Đăng xuất
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 2. Stats & Charts Area */}
          <div className="md:col-span-2 space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <CreditCard className="w-8 h-8 text-green-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {(data.stats.totalSpent / 1000000).toFixed(1)}M
                  </div>
                  <p className="text-xs text-gray-500">Tổng chi tiêu (VNĐ)</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <History className="w-8 h-8 text-blue-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{data.stats.totalBookings}</div>
                  <p className="text-xs text-gray-500">Lượt đặt phòng</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <MapPin className="w-8 h-8 text-purple-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">{data.stats.visitedHotels}</div>
                  <p className="text-xs text-gray-500">Khách sạn đã đi</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                  <ShieldCheck className="w-8 h-8 text-amber-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">Vàng</div>
                  <p className="text-xs text-gray-500">Hạng thành viên</p>
                </CardContent>
              </Card>
            </div>

            {/* Spending Chart */}
            <Card className="h-75">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Thống kê thanh toán</CardTitle>
                <CardDescription>Chi tiêu trong 6 tháng gần nhất</CardDescription>
              </CardHeader>
              <CardContent className="h-55">
                {data.chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value / 1000000}M`}
                      />
                      <Tooltip
                        formatter={(value: number | undefined) => value !== undefined ? formatCurrency(value) : '0 ₫'} 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                        {data.chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#3b82f6" : "#60a5fa"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-400">Chưa có dữ liệu thanh toán</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 3. Detailed Tabs (Portfolio) */}
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="bookings">Lịch sử Đặt phòng</TabsTrigger>
            <TabsTrigger value="reviews">Đánh giá của tôi</TabsTrigger>
          </TabsList>

          {/* BOOKINGS TAB */}
          <TabsContent value="bookings" className="mt-6 space-y-4">
            {data.bookings.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-lg shadow">
                <p className="text-gray-500">Bạn chưa có đơn đặt phòng nào.</p>
              </div>
            ) : (
              data.bookings.map((booking) => {
                const hotel = booking.bookingDetails[0]?.room?.hotel;
                const room = booking.bookingDetails[0]?.room;
                return (
                  <Card key={booking.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="flex gap-4">
                          <div className="h-16 w-16 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                            <Calendar className="h-8 w-8 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-gray-900">{hotel?.name || "Khách sạn không xác định"}</h3>
                            <p className="text-sm text-gray-500">{room?.roomType} • {format(new Date(booking.checkInExpected), 'dd/MM/yyyy')} - {format(new Date(booking.checkOutExpected), 'dd/MM/yyyy')}</p>
                            <p className="text-xs text-gray-400 mt-1">Mã đơn: #{booking.id}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600 text-lg">{formatCurrency(Number(booking.totalPrice))}</p>
                          <Badge className={`mt-1 ${getStatusColor(booking.status?.statusName)}`}>
                            {booking.status?.statusName || "Unknown"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </TabsContent>

          {/* REVIEWS TAB */}
          <TabsContent value="reviews" className="mt-6 space-y-4">
            {data.reviews.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-lg shadow">
                <p className="text-gray-500">Bạn chưa viết đánh giá nào.</p>
              </div>
            ) : (
              data.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900">{review.hotel?.name}</h4>
                        <div className="flex items-center gap-1 my-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                          ))}
                        </div>
                        <p className="text-gray-600 mt-2 text-sm">&quot;{review.comments}&quot;</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {review.reviewDate ? format(new Date(review.reviewDate), 'dd/MM/yyyy') : ''}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>

      </div>
    </div>
  )
}