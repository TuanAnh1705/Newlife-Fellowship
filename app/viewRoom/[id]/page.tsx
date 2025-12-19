"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Calendar,
  MapPin,
  Star,
  Users,
  Coffee,
  CalendarDays,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import DatePicker from "@/components/date-picker"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"

const MotionImage = motion(Image)

interface Hotel {
  id: number
  name: string
  address: string
  city: string
  rating: number
  imageUrls: string[]
}

interface Room {
  id: number
  roomType: string
  price: number
  availability: boolean
  finalPrice: number
  imageUrls: string[]
  hotel: Hotel
  promotionsApplied?: {
    id: string
    promotion: {
      id: string
      description: string
      discount: number
    }
  }[]
  amenities?: {
    id: number
    amenity: {
      id: number
      amenityName: string
      description: string
      icon: string
    }
  }[]
}

export default function ViewRoomPage() {
  const { id } = useParams()
  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)

  const [checkIn, setCheckIn] = useState<Date | null>(null)
  const [checkOut, setCheckOut] = useState<Date | null>(null)
  const [available, setAvailable] = useState<boolean | null>(null)
  const [checking, setChecking] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const [user, setUser] = useState<{ id: number; email: string; name: string } | null>(null)
  const [userLoading, setUserLoading] = useState(true)
  const [showLoginAlert, setShowLoginAlert] = useState(false)

  const [numberOfNights, setNumberOfNights] = useState(0)
  const [totalOriginalPrice, setTotalOriginalPrice] = useState(0)
  const [totalFinalPrice, setTotalFinalPrice] = useState(0)
  const [totalDiscount, setTotalDiscount] = useState(0)
  const [availabilityMessage, setAvailabilityMessage] = useState<string | null>(null)

  const router = useRouter()

  const roomImages: string[] =
    (room?.imageUrls && Array.isArray(room.imageUrls) ? room.imageUrls : []) ??
    ["/placeholder.svg?height=400&width=600"]

  const formatImageUrl = (url: string) => {
    if (!url) return "/placeholder.svg"
    if (url.startsWith("http")) return url
    return `/uploads/${url}`
  }

  const formatDateForURL = (date: Date | null): string => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  // Cải thiện việc lấy thông tin user cho Vercel
  useEffect(() => {
  const fetchUser = async () => {
    setUserLoading(true)
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      })

      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setUserLoading(false)
    }
  }

  fetchUser()
}, [])


  // Lấy dữ liệu phòng
  useEffect(() => {
    async function fetchRoom() {
      if (!id) {
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`/api/rooms/${id}`)

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`)
        }

        const data = await res.json()
        setRoom(data)
        setTotalOriginalPrice(data.price)
        setTotalFinalPrice(data.finalPrice ?? data.price)
        setTotalDiscount(data.price - (data.finalPrice ?? data.price))
      } catch (err) {
        console.error("Failed to fetch room:", err)
        setRoom(null)
      } finally {
        setLoading(false)
      }
    }
    fetchRoom()
  }, [id])

  // Tính toán lại giá khi ngày thay đổi
  useEffect(() => {
    if (checkIn && checkOut && room) {
      const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime())
      const oneDay = 1000 * 60 * 60 * 24
      const nights = Math.floor(diffTime / oneDay)

      if (nights > 0) {
        const pricePerNight = room.finalPrice ?? room.price
        setNumberOfNights(nights)
        setTotalOriginalPrice(room.price * nights)
        setTotalFinalPrice(pricePerNight * nights)
        setTotalDiscount((room.price - pricePerNight) * nights)
      } else {
        setNumberOfNights(0)
        setTotalOriginalPrice(room.price)
        setTotalFinalPrice(room.finalPrice ?? room.price)
        setTotalDiscount(room.price - (room.finalPrice ?? room.price))
      }
    } else {
      setNumberOfNights(0)
      if (room) {
        setTotalOriginalPrice(room.price)
        setTotalFinalPrice(room.finalPrice ?? room.price)
        setTotalDiscount(room.price - (room.finalPrice ?? room.price))
      }
    }
  }, [checkIn, checkOut, room])

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev === roomImages.length - 1 ? 0 : prev + 1))
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + roomImages.length) % roomImages.length)
  }

  async function handleCheckAvailability() {
    if (!checkIn || !checkOut) {
      setAvailabilityMessage("Vui lòng chọn ngày trước khi kiểm tra.")
      setAvailable(null)
      return
    }

    if (checkIn.getTime() >= checkOut.getTime()) {
      setAvailabilityMessage("Ngày trả phòng phải sau ngày nhận phòng.")
      setAvailable(null)
      return
    }

    try {
      setChecking(true)
      setAvailabilityMessage(null)
      setAvailable(null)

      const checkInStr = formatDateForURL(checkIn)
      const checkOutStr = formatDateForURL(checkOut)

      const res = await fetch(
        `/api/rooms/${id}/available?checkIn=${checkInStr}&checkOut=${checkOutStr}`
      )

      if (!res.ok) {
        throw new Error(`Server responded with status: ${res.status}`)
      }

      const data = await res.json()

      setAvailable(data.available)

      if (data.available) {
        setAvailabilityMessage("Phòng còn trống! Bạn có thể đặt phòng.")
      } else {
        setAvailabilityMessage("Phòng đã được đặt trong thời gian này. Vui lòng chọn ngày khác.")
      }
    } catch (err) {
      console.error("Failed to check availability:", err)
      setAvailable(false)
      setAvailabilityMessage("Có lỗi xảy ra khi kiểm tra tình trạng phòng. Vui lòng thử lại.")
    } finally {
      setChecking(false)
    }
  }

  //Cải thiện hàm handleBookRoom cho Vercel
  function handleBookRoom() {
  if (!user) {
    setShowLoginAlert(true)
    return
  }

  if (!checkIn || !checkOut || available !== true) {
    setAvailabilityMessage("Vui lòng kiểm tra tình trạng phòng trước khi đặt.")
    return
  }

  const checkInStr = formatDateForURL(checkIn)
  const checkOutStr = formatDateForURL(checkOut)

  router.push(
    `/bookRoom/${room?.id}?checkIn=${checkInStr}&checkOut=${checkOutStr}`
  )
}


  if (loading || userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">
            {loading ? "Đang tải dữ liệu phòng..." : "Đang kiểm tra đăng nhập..."}
          </p>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">Không tìm thấy phòng.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <AlertDialog open={showLoginAlert} onOpenChange={setShowLoginAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn cần đăng nhập</AlertDialogTitle>
            <AlertDialogDescription>
              Vui lòng đăng nhập để tiếp tục đặt phòng.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push("/login")} className="bg-red-500">
              Đăng nhập
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* VIDEO HEADER */}
      <div className="relative overflow-hidden h-125 mb-8 shadow-xl">
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/Intro.mp4" type="video/mp4" />
          Trình duyệt của bạn không hỗ trợ thẻ video.
        </video>

        <div className="absolute inset-0 bg-black/50"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-end pb-8">
          <div className="text-white w-full">
            <div className="flex items-end justify-between drop-shadow-lg">
              <div>
                <h1 className="text-5xl font-bold mb-2">{room.roomType}</h1>
                <div className="flex items-center space-x-4 text-gray-200">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-5 h-5 text-yellow-400" />
                    <span>{room.hotel.name}</span>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-400/90 text-gray-900 border-none font-semibold">
                    <Star className="w-4 h-4 fill-gray-900 text-gray-900 mr-1" />
                    {room.hotel.rating?.toFixed(1) || "Mới"}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-extrabold text-white flex items-center justify-end">
                  {(room.finalPrice ?? room.price).toLocaleString("vi-VN")} VND
                </div>
                <div className="text-lg font-semibold text-gray-300">/ mỗi đêm</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0 md:mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <Card className="overflow-hidden p-0 rounded-xl">
              <CardContent className="p-0">
                <div className="relative">
                  <div className="aspect-16/10 relative overflow-hidden rounded-t-xl">
                    <AnimatePresence mode="wait">
                      <MotionImage
                        key={currentImageIndex}
                        src={roomImages[currentImageIndex] || "/placeholder.svg"}
                        alt={`${room.roomType} - Ảnh ${currentImageIndex + 1}`}
                        fill
                        unoptimized
                        className="absolute inset-0 w-full h-full object-cover object-top rounded-xl"
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.5 }}
                      />
                    </AnimatePresence>
                  </div>

                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                  </button>

                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all duration-200"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>
                </div>

                {room.imageUrls && room.imageUrls.length > 1 && (
                  <div className="p-4">
                    <div className="flex space-x-2 overflow-x-auto">
                      {room.imageUrls.map((url, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImageIndex(idx)}
                          className={`shrink-0 relative w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${idx === currentImageIndex ? "border-primary" : "border-transparent"
                            }`}
                        >
                          <Image src={formatImageUrl(url)} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Amenities */}
            {room.amenities && room.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Coffee className="w-5 h-5 text-accent" />
                    <span>Tiện nghi phòng</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {room.amenities.map((a) => {
                      const normalizeName = (icon: string) =>
                        icon.charAt(0).toUpperCase() + icon.slice(1)
                      const iconKey = a.amenity.icon ? normalizeName(a.amenity.icon) : ""
                      const IconComponent =
                        (LucideIcons[iconKey as keyof typeof LucideIcons] ||
                          LucideIcons.HelpCircle) as LucideIcon
                      return (
                        <div
                          key={a.id}
                          className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="shrink-0 w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                            <IconComponent className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground">{a.amenity.amenityName}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{a.amenity.description}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Promotions */}
            {room.promotionsApplied && room.promotionsApplied.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    <span>Ưu đãi đặc biệt</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {room.promotionsApplied.map((promo) => (
                      <div
                        key={promo.id}
                        className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                      >
                        <p className="font-medium text-green-800">{promo.promotion.description}</p>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          -{promo.promotion.discount}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-accent" />
                  <span>Đặt phòng</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <DatePicker
                    selected={checkIn}
                    onChange={setCheckIn}
                    minDate={new Date()}
                    placeholder="Chọn ngày nhận phòng"
                    label="Ngày nhận phòng"
                    icon={<CalendarDays className="w-4 h-4" />}
                  />
                  <DatePicker
                    selected={checkOut}
                    onChange={setCheckOut}
                    minDate={checkIn ? new Date(checkIn.getTime() + 86400000) : new Date()}
                    placeholder="Chọn ngày trả phòng"
                    label="Ngày trả phòng"
                    icon={<LogOut className="w-4 h-4" />}
                  />

                  <Button
                    onClick={handleCheckAvailability}
                    disabled={checking}
                    className="w-full bg-transparent"
                    variant="outline"
                  >
                    {checking ? "Đang kiểm tra..." : "Kiểm tra tình trạng"}
                  </Button>

                  {availabilityMessage && (
                    <p className={`text-sm mt-2 text-center ${available ? "text-green-600" : "text-red-600"
                      }`}>
                      {availabilityMessage}
                    </p>
                  )}
                </div>

                <Button
                  onClick={handleBookRoom}
                  disabled={!checkIn || !checkOut || available !== true}
                  className={`w-full text-white
                  ${!checkIn || !checkOut
                      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                      : available === null
                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                        : available === false
                          ? "bg-red-500 cursor-not-allowed"
                          : "bg-green-600 hover:bg-green-700"}
                    `}
                >
                  <Users className="w-4 h-4 mr-2" />
                  {!checkIn || !checkOut
                    ? "Chọn ngày để đặt"
                    : available === null
                      ? "Hãy kiểm tra tình trạng"
                      : available
                        ? "Đặt phòng ngay"
                        : "Phòng đã được đặt"}
                </Button>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Giá gốc{" "}
                      {numberOfNights > 0 && `(${numberOfNights} đêm)`}
                    </span>
                    <span>
                      {totalOriginalPrice.toLocaleString("vi-VN")} VND
                    </span>
                  </div>
                  {room.finalPrice !== room.price && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>
                        Giảm giá{" "}
                        {numberOfNights > 0 && `(${numberOfNights} đêm)`}
                      </span>
                      <span>
                        -{totalDiscount.toLocaleString("vi-VN")} VND
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-lg border-t pt-2">
                    <span>
                      Tổng cộng{" "}
                      {numberOfNights > 0 && `(${numberOfNights} đêm)`}
                    </span>
                    <span className="text-primary">
                      {totalFinalPrice.toLocaleString("vi-VN")} VND
                    </span>
                  </div>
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