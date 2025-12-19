/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  ArrowLeft,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import api from "@/lib/api"
import toast from "react-hot-toast"
import ReviewModal from "@/components/ReviewModal"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import Image from "next/image"

interface Hotel {
  id: number
  name: string
  address: string
  city: string
  imageUrls: string | null
}

interface Room {
  id: number
  roomType: string
  hotel: Hotel
}

interface BookingDetail {
  id: number
  room: Room
}

interface Payment {
  id: number
  amount: string
  paymentMethod: string
  status: string
  paymentDate: string
}

interface BookingStatus {
  id: number
  statusName: string
}

interface Booking {
  id: number
  checkInExpected: string | null
  checkOutExpected: string | null
  totalPrice: string | null
  createdAt: string
  status: BookingStatus | null
  payments: Payment[]
  bookingDetails: BookingDetail[]
  hasReviewed: boolean
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewModal, setReviewModal] = useState<{
    isOpen: boolean
    hotelId: number
    hotelName: string
    bookingId: number
  } | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const response = await api.get("/api/bookings/my-bookings")
      setBookings(response.data.bookings)
    } catch (error: any) {
      console.error("Error fetching bookings:", error)
      if (error.response?.status === 401) {
        toast.error("Vui lòng đăng nhập để xem đơn đặt phòng")
        router.push("/login?from=/bookings")
      } else {
        toast.error("Không thể tải danh sách đặt phòng")
      }
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (statusName: string | undefined) => {
    switch (statusName?.toLowerCase()) {
      case "confirmed":
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Đã xác nhận
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Đang xử lý
          </Badge>
        )
      case "cancelled":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Đã hủy
          </Badge>
        )
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            {statusName || "Không xác định"}
          </Badge>
        )
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Đã thanh toán
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Chờ thanh toán
          </Badge>
        )
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Thất bại
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatImageUrl = (url: string) => {
    if (!url) return "/placeholder.svg"
    if (url.startsWith("http")) return url
    return `/uploads/${url}`
  }

  const getHotelImage = (imageUrls: string | null) => {
    if (!imageUrls) return "/placeholder.svg"
    try {
      const urls = JSON.parse(imageUrls)
      return formatImageUrl(urls[0])
    } catch {
      return "/placeholder.svg"
    }
  }

  const handleReview = (booking: Booking) => {
    const hotel = booking.bookingDetails[0]?.room?.hotel
    if (hotel) {
      setReviewModal({
        isOpen: true,
        hotelId: hotel.id,
        hotelName: hotel.name,
        bookingId: booking.id,
      })
    }
  }

  const canReview = (booking: Booking) => {
    // Chỉ cho review nếu payment completed và chưa review
    const hasCompletedPayment = booking.payments.some(
      (p) => p.status.toLowerCase() === "completed"
    )
    return hasCompletedPayment && !booking.hasReviewed
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xl font-medium text-gray-700">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/")}
              className="group"
            >
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Quay lại
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Đơn đặt phòng của tôi
              </h1>
              <p className="text-gray-600 mt-1">
                Quản lý tất cả các đơn đặt phòng của bạn
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {bookings.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Chưa có đơn đặt phòng nào
              </h3>
              <p className="text-gray-500 mb-6">
                Bạn chưa có đơn đặt phòng nào. Hãy tìm kiếm và đặt phòng ngay!
              </p>
              <Button
                onClick={() => router.push("/")}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Tìm kiếm khách sạn
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const hotel = booking.bookingDetails[0]?.room?.hotel
              const room = booking.bookingDetails[0]?.room
              const latestPayment = booking.payments[0]

              return (
                <Card key={booking.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <CardHeader className="bg-white">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-xl">
                          Đơn đặt số #{booking.id}
                        </CardTitle>
                        <div className="flex flex-wrap gap-2">
                          {getStatusBadge(booking.status?.statusName)}
                          {latestPayment && getPaymentStatusBadge(latestPayment.status)}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Ngày đặt</p>
                        <p className="font-semibold">
                          {format(new Date(booking.createdAt), "dd/MM/yyyy", {
                            locale: vi,
                          })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Hotel Info */}
                      <div className="lg:col-span-2 space-y-4">
                        <div className="flex gap-4">
                          <div className="relative w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={getHotelImage(hotel?.imageUrls || null)}
                              alt={hotel?.name || "Hotel"}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                              {hotel?.name}
                            </h3>
                            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                              <MapPin className="w-4 h-4" />
                              {hotel?.address}, {hotel?.city}
                            </p>
                            <p className="text-sm text-gray-700 mt-2 font-medium">
                              Loại phòng: {room?.roomType}
                            </p>
                          </div>
                        </div>

                        {/* Check-in/out */}
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Nhận phòng</p>
                            <p className="font-semibold flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-blue-500" />
                              {booking.checkInExpected
                                ? format(
                                    new Date(booking.checkInExpected),
                                    "dd/MM/yyyy",
                                    { locale: vi }
                                  )
                                : "Chưa xác định"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Trả phòng</p>
                            <p className="font-semibold flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-purple-500" />
                              {booking.checkOutExpected
                                ? format(
                                    new Date(booking.checkOutExpected),
                                    "dd/MM/yyyy",
                                    { locale: vi }
                                  )
                                : "Chưa xác định"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Payment & Actions */}
                      <div className="space-y-4">
                        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Tổng tiền:</span>
                            <span className="text-xl font-bold text-blue-600">
                              {parseFloat(booking.totalPrice || "0").toLocaleString("vi-VN")} VND
                            </span>
                          </div>

                          {latestPayment && (
                            <>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">Phương thức:</span>
                                <span className="font-medium flex items-center gap-1">
                                  <CreditCard className="w-4 h-4" />
                                  {latestPayment.paymentMethod}
                                </span>
                              </div>
                              {latestPayment.paymentDate && (
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600">Ngày thanh toán:</span>
                                  <span className="font-medium">
                                    {format(
                                      new Date(latestPayment.paymentDate),
                                      "dd/MM/yyyy",
                                      { locale: vi }
                                    )}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2">
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => router.push(`/viewHotel/${hotel?.id}`)}
                          >
                            Xem chi tiết khách sạn
                          </Button>

                          {canReview(booking) ? (
                            <Button
                              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                              onClick={() => handleReview(booking)}
                            >
                              <Star className="w-4 h-4 mr-2" />
                              Đánh giá khách sạn
                            </Button>
                          ) : booking.hasReviewed ? (
                            <Button
                              variant="outline"
                              className="w-full"
                              disabled
                            >
                              <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                              Đã đánh giá
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <ReviewModal
          isOpen={reviewModal.isOpen}
          onClose={() => setReviewModal(null)}
          hotelId={reviewModal.hotelId}
          hotelName={reviewModal.hotelName}
          bookingId={reviewModal.bookingId}
          onSuccess={() => {
            fetchBookings() // Refresh bookings
            setReviewModal(null)
          }}
        />
      )}
    </div>
  )
}