/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import api from "@/lib/api"
import {
  MapPin,
  Star,
  Coffee,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Copy,
  Check,
  Facebook,
  Twitter,
  Linkedin,
  X,
  Maximize2,
  BedSingle,
  DollarSign,
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState, useMemo } from "react"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"
import "leaflet/dist/leaflet.css"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AnimatePresence, motion } from "framer-motion"
import Image from "next/image"
import { format } from "date-fns"
import { vi } from "date-fns/locale"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"
import { cn } from "@/lib/utils"

// Dynamic Import cho Leaflet Map
const LeafletMap = dynamic(() => import("../components/leafletMap"), { ssr: false })

// Hằng số cho phân trang phòng
const ROOMS_PER_PAGE = 5


const normalizeUrl = (url?: string) => {
  if (!url) return null
  if (url.startsWith("http")) return url
  if (url.startsWith("/")) return url
  return `/uploads/${url}`
}

const formatImageUrl = (url: string) => { 
  if (!url) return "/placeholder.svg"
  if (url.startsWith("http")) return url
  return `/uploads/${url}`
}

const getAmenityIcon = (iconName: string) => {
  const normalizeName = (icon: string) => icon.charAt(0).toUpperCase() + icon.slice(1)
  const iconKey = normalizeName(iconName)
  const customIcons: Record<string, LucideIcon> = {
    pool: LucideIcons.Waves,
    wifi: LucideIcons.Wifi,
    restaurant: LucideIcons.Utensils,
    parking: LucideIcons.ParkingCircle,
    airconditioning: LucideIcons.Snowflake,
  }

  const IconComponent = (customIcons[iconName.toLowerCase()] ||
    LucideIcons[iconKey as keyof typeof LucideIcons] ||
    LucideIcons.HelpCircle) as LucideIcon
  return IconComponent
}


// --- Interfaces ---

interface Room {
  id: number
  roomType: string
  price: number
  availability: boolean
  finalPrice: number
}

interface Amenity {
  id: number
  name?: string
  description?: string
  icon?: string
}

interface Hotel {
  id: number
  name: string
  address?: string
  city?: string
  rating?: number
  description?: string
  imageUrls?: string[]
  rooms: Room[]
  amenities: Amenity[]
}

interface ReviewData {
  id: number
  rating: number
  comments: string | null
  reviewDate: string
  customer: {
    name: string | null
    email: string
  }
}

interface ReviewsResponse {
  reviews: ReviewData[]
  averageRating: number
  totalReviews: number
}

// --- Image Gallery Modal Component---

const ImageGalleryModal = ({ images, isOpen, onClose }: { images: string[], isOpen: boolean, onClose: () => void }) => {
  const [current, setCurrent] = useState(0)

  const next = () => setCurrent((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  const prev = () => setCurrent((prev) => (prev === 0 ? images.length - 1 : prev - 1))

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    if (isOpen) setCurrent(0);

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
  className={cn(
    "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
    "w-[96vw] max-w-400 h-[92vh]",
    "p-0 bg-black/40 flex flex-col",
    "z-100 border-none rounded-xl",
    "data-[state=open]:animate-in data-[state=closed]:animate-out"
  )}
>

        <DialogTitle className="sr-only">Thư viện ảnh khách sạn</DialogTitle>

        <div className="flex justify-between items-center p-4 bg-black/50 sticky top-0 z-10 shrink-0">
          <button onClick={onClose} className="p-2 text-white hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
          <span className="text-white font-medium">
            {current + 1} / {images.length}
          </span>
        </div>

        <div className="relative flex-1 overflow-hidden">
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white z-10 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white z-10 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              key={current}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-[90vw] max-h-[90vh] w-full h-full"
            >
              <Image
                src={images[current] || "/placeholder.svg"}
                alt={`Image ${current + 1}`}
                fill
                className="object-contain"
              />
            </motion.div>
          </div>
        </div>

        {/* Thumbnails at the bottom */}
        <div className="p-4 bg-black/50 flex justify-center space-x-2 overflow-x-auto shrink-0">
          {images.map((url, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`relative w-16 h-12 rounded-md border-2 shrink-0 transition-colors ${index === current ? "border-blue-500" : "border-transparent opacity-60 hover:opacity-100"
                }`}
            >
              <Image src={formatImageUrl(url)} alt={`Thumb ${index + 1}`} fill className="object-cover rounded-md" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};



export default function ViewHotelPage() {
  const { id } = useParams<{ id: string }>()
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [loading, setLoading] = useState(true)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const [isLiked, setIsLiked] = useState(false)
  const [isLikeLoading, setIsLikeLoading] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const router = useRouter()

  const [reviews, setReviews] = useState<ReviewsResponse>({
    reviews: [],
    averageRating: 0,
    totalReviews: 0,
  })

  const [roomsToShow, setRoomsToShow] = useState(ROOMS_PER_PAGE)


  const hotelImages: string[] = useMemo(() => {
    let parsedImages: string[] = [];
    try {
      if (hotel?.imageUrls) {
        if (typeof hotel.imageUrls === "string") {
          parsedImages = JSON.parse(hotel.imageUrls);
        } else if (Array.isArray(hotel.imageUrls)) {
          parsedImages = hotel.imageUrls;
        }
      }
    } catch (e) {
      console.error("Parse imageUrls error:", e);
    }

    return parsedImages.map(normalizeUrl).filter((url): url is string => !!url).length > 0
      ? parsedImages.map(normalizeUrl).filter((url): url is string => !!url)
      : ["/placeholder.svg?height=400&width=600"];
  }, [hotel?.imageUrls]);

  const minPrice = useMemo(() => {
    if (!hotel?.rooms || hotel.rooms.length === 0) return null;
    return Math.min(...hotel.rooms.map((r) => r.finalPrice));
  }, [hotel?.rooms]);


  async function geocode(address: string) {
    try {
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`)
      const data = await res.json()
      if (data.length > 0) {
        return {
          lat: Number(data[0].lat),
          lng: Number(data[0].lon),
        }
      }
    } catch (error) {
      console.error("Geocode error", error)
    }
    return null
  }

  useEffect(() => {
    if (!id) return

    // Check like status
    api.get(`/api/hotels/${id}/favorite`)
      .then(res => setIsLiked(res.data.isLiked))
      .catch(() => setIsLiked(false))

  }, [id])

  useEffect(() => {
    if (!id) return

    let isMounted = true

    const fetchData = async () => {
      try {
        const hotelRes = await api.get(`/api/hotels/${id}`)
        if (isMounted) {
          const hotelData = hotelRes.data as Hotel
          setHotel(hotelData)
          setLoading(false)

          if (hotelData.address || hotelData.city) {
            const c = await geocode(`${hotelData.address || ""} ${hotelData.city || ""}`)
            if (c && isMounted) setCoords(c)
          }
        }

        const reviewsRes = await api.get(`/api/hotels/${id}/reviews`)
        if (isMounted) {
          setReviews(reviewsRes.data)
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        if (isMounted) setLoading(false)
      }
    }

    fetchData()

    return () => {
      isMounted = false
    }
  }, [id])

  const handleToggleLike = async () => {
    if (isLikeLoading) return
    setIsLikeLoading(true)

    const previousState = isLiked
    setIsLiked(!previousState)

    try {
      await api.post(`/api/hotels/${id}/favorite`)
    } catch (error: any) {
      setIsLiked(previousState)
      if (error.response?.status === 401) {
        alert("Vui lòng đăng nhập để thêm vào danh sách yêu thích!")
        router.push("/login")
      } else {
        alert("Có lỗi xảy ra, vui lòng thử lại.")
      }
    } finally {
      setIsLikeLoading(false)
    }
  }

  const handleCopyLink = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const shareToSocial = (platform: 'facebook' | 'twitter' | 'linkedin') => {
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(`Xem khách sạn ${hotel?.name} tuyệt vời này nhé!`)

    let shareUrl = ''
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`
        break
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`
        break
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`
        break
    }
    window.open(shareUrl, '_blank', 'width=600,height=400')
  }

  const availableRooms = useMemo(() => hotel?.rooms.filter(r => r.availability) || hotel?.rooms || [], [hotel?.rooms]);
  const totalRoomsCount = hotel?.rooms.length || 0;
  const roomsToDisplay = availableRooms.slice(0, roomsToShow);



  if (loading) return <div>Loading...</div>
  if (!hotel) return <div>Không tìm thấy khách sạn</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <ImageGalleryModal images={hotelImages} isOpen={isGalleryOpen} onClose={() => setIsGalleryOpen(false)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-40 space-y-10">

        {/* --- 1. HEADER / IMAGE GALLERY --- */}
        <div className="space-y-6">
          {/* Tên và Action Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-4xl font-bold text-gray-900 leading-tight">{hotel.name}</h1>
            </div>

            {/* Like & Share Buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleToggleLike}
                disabled={isLikeLoading}
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${isLiked ? "bg-red-500 text-white" : "bg-white border hover:bg-gray-50 text-gray-700"
                  } ${isLikeLoading ? "opacity-70 cursor-not-allowed" : "hover:scale-105"}`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              </button>

              <button
                onClick={() => setIsShareOpen(true)}
                className="w-10 h-10 bg-white border hover:bg-gray-50 text-gray-700 rounded-full flex items-center justify-center shadow-md transition-all duration-200 hover:scale-105"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Image Layout (1 lớn bên trái, 2+ nhỏ bên phải) */}
          <div className="grid grid-cols-1 md:grid-cols-3 md:gap-3 h-112.5 overflow-hidden rounded-2xl shadow-2xl">
            {/* Image 1: Lớn (Col Span 2) */}
            <div className="md:col-span-2 relative h-full cursor-pointer group" onClick={() => setIsGalleryOpen(true)}>
              <Image
                src={formatImageUrl(hotelImages[0])}
                alt={`${hotel.name} 1`}
                fill
                className="object-cover group-hover:opacity-90 transition-opacity"
                priority
              />
              <div className="absolute top-3 right-3 p-2 bg-white/50 rounded-full text-white backdrop-blur-sm shadow-md">
                <Maximize2 className="w-5 h-5 text-gray-900" />
              </div>
            </div>

            {/* Images 2 & 3 & More (Col Span 1) */}
            <div className="hidden md:grid grid-rows-2 gap-3 h-full">
              {/* Image 2 (Row 1) */}
              <div className="relative row-span-1 cursor-pointer group" onClick={() => setIsGalleryOpen(true)}>
                {hotelImages.length > 1 && (
                  <Image
                    src={formatImageUrl(hotelImages[1])}
                    alt={`${hotel.name} 2`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
                <div className="absolute top-2 right-2 p-1 bg-white/50 rounded-full text-white backdrop-blur-sm shadow-md">
                  <Maximize2 className="w-4 h-4 text-gray-900" />
                </div>
              </div>
              {/* Image 3 + More (Row 2) */}
              <div
                className="relative row-span-1 cursor-pointer group"
                onClick={() => setIsGalleryOpen(true)}
              >
                {hotelImages.length > 2 && (
                  <Image
                    src={formatImageUrl(hotelImages[2])}
                    alt={`${hotel.name} 3`}
                    fill
                    className="object-cover"
                  />
                )}

                {/* Overlay cho ảnh thứ 4 trở đi */}
                {hotelImages.length > 3 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center group-hover:bg-black/60 transition-colors">
                    <span className="text-white text-3xl font-bold">
                      +{hotelImages.length - 3}
                    </span>
                  </div>
                )}
                {/* Biểu tượng mở rộng (Maximize) */}
                <div className="absolute top-2 right-2 p-1 bg-white/50 rounded-full text-white backdrop-blur-sm shadow-md">
                  <Maximize2 className="w-4 h-4 text-gray-900" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- 2. HOTEL INFO & DESCRIPTION --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Info & Description */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col space-y-2 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200 text-base py-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                  {reviews.averageRating > 0 ? reviews.averageRating.toFixed(1) : hotel.rating?.toFixed(1) || "Mới"}
                </Badge>
                <span className="text-sm text-gray-600">({reviews.totalReviews} đánh giá)</span>
              </div>

              {hotel.address && (
                <p className="text-lg text-gray-600 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  {hotel.address}
                </p>
              )}
            </div>

            {hotel.description && (
              <Card className="shadow-sm border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-gray-800">Mô tả về khách sạn</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{hotel.description}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Price Box (Sticky) */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8 border-2 border-green-100 bg-green-50/50 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-bold text-green-700 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Giá bắt đầu từ
                </CardTitle>
              </CardHeader>
              <CardContent>
                {minPrice !== null ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-green-600">
                      {minPrice.toLocaleString("vi-VN")} VND
                    </span>
                    <span className="text-base text-gray-600">/đêm</span>
                  </div>
                ) : (
                  <span className="text-lg text-gray-500">Vui lòng liên hệ</span>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ---  AMENITIES SECTION --- */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Coffee className="w-5 h-5 text-blue-500" />
              Tiện nghi & Dịch vụ khách sạn
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hotel.amenities.length ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {hotel.amenities.map((amenity) => {
                  const IconComponent = getAmenityIcon(amenity.icon || "")

                  return (
                    <div
                      key={amenity.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors duration-200 border border-gray-200"
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                        <IconComponent className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-medium text-gray-800 text-sm">{amenity.name}</span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Coffee className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Thông tin tiện nghi đang được cập nhật</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* --- ROOMS SECTION  --- */}
        <Card id="rooms-section" className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <BedSingle className="w-5 h-5 text-blue-500" />
              Các loại phòng ({totalRoomsCount})
            </CardTitle>
            {totalRoomsCount === 0 && (
              <p className="text-sm text-gray-500">Hiện tại khách sạn chưa có phòng nào.</p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {roomsToDisplay.map((room) => (
              <div
                key={room.id}
                className={`p-4 border rounded-xl flex justify-between items-center transition-all ${room.availability ? "bg-white hover:shadow-md" : "bg-gray-100 opacity-70"}`}
              >
                <div className="flex-1 space-y-1">
                  <h3 className="text-lg font-semibold text-gray-800">{room.roomType}</h3>
                  <Badge
                    variant={room.availability ? "default" : "destructive"}
                    className={room.availability ? "bg-green-500 hover:bg-green-600" : ""}
                  >
                    {room.availability ? "Còn phòng" : "Hết phòng"}
                  </Badge>
                </div>

                <div className="text-right flex flex-col justify-center items-end space-y-1">
                  {room.finalPrice < room.price && (
                    <span className="text-sm text-gray-400 line-through">
                      {room.price.toLocaleString("vi-VN")} VND
                    </span>
                  )}
                  <div className="flex items-baseline gap-1">
                    <span className={`text-xl font-bold ${room.finalPrice < room.price ? "text-red-600" : "text-blue-600"}`}>
                      {room.finalPrice.toLocaleString("vi-VN")} VND
                    </span>
                    <span className="text-sm text-gray-500">/đêm</span>
                  </div>
                </div>

                <Button
                  onClick={() => router.push(`/viewRoom/${room.id}`)}
                  className="ml-8 px-6 shrink-0"
                  disabled={!room.availability}
                  variant={room.availability ? "default" : "outline"}
                >
                  {room.availability ? "Xem chi tiết" : "Hết phòng"}
                </Button>
              </div>
            ))}

            {hotel.rooms.length > ROOMS_PER_PAGE && roomsToShow < hotel.rooms.length && (
              <div className="text-center pt-4">
                <Button variant="outline" onClick={() => setRoomsToShow(prev => prev + ROOMS_PER_PAGE)}>
                  Xem thêm {Math.min(ROOMS_PER_PAGE, hotel.rooms.length - roomsToShow)} phòng
                </Button>
              </div>
            )}

          </CardContent>
        </Card>

        {/* --- LOCATION & REVIEWS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Section */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                Vị trí khách sạn
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full h-64 rounded-lg overflow-hidden">
                {coords ? (
                  <LeafletMap lat={coords.lat} lng={coords.lng} name={hotel.name} />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <MapPin className="w-8 h-8 text-gray-400 mx-auto" />
                      <p className="text-gray-500 text-sm">Không tìm thấy vị trí trên bản đồ</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Reviews Section */}
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold text-gray-800">Đánh giá từ khách hàng</CardTitle>
                {reviews.totalReviews > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-xl font-bold text-gray-900">{reviews.averageRating}</span>
                    </div>
                    <span className="text-sm text-gray-500">({reviews.totalReviews} đánh giá)</span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {reviews.reviews.length > 0 ? (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {reviews.reviews.map((review) => (
                    <div
                      key={review.id}
                      className="p-4 rounded-lg bg-linear-to-r from-yellow-50 to-orange-50 border border-yellow-100"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-gray-900">{review.customer.name || "Khách hàng"}</p>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-4 h-4 ${i < (review.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                    }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            {review.reviewDate
                              ? format(new Date(review.reviewDate), "dd MMMM yyyy", {
                                locale: vi,
                              })
                              : ""}
                          </p>
                        </div>
                      </div>
                      {review.comments && <p className="text-gray-700 text-sm leading-relaxed mt-2">{review.comments}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Chưa có đánh giá nào</p>
                  <p className="text-gray-400 text-sm mt-1">Hãy là người đầu tiên đánh giá khách sạn này</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {isShareOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShareOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            />
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Chia sẻ khách sạn</h3>
                <button onClick={() => setIsShareOpen(false)} className="p-1 hover:bg-gray-100 rounded-full">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Social Links */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => shareToSocial('facebook')}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-blue-50 transition-colors group"
                >
                  <div className="w-12 h-12 bg-[#1877F2] rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Facebook className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Facebook</span>
                </button>

                <button
                  onClick={() => shareToSocial('twitter')}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-sky-50 transition-colors group"
                >
                  <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Twitter className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">X / Twitter</span>
                </button>

                <button
                  onClick={() => shareToSocial('linkedin')}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-blue-50 transition-colors group"
                >
                  <div className="w-12 h-12 bg-[#0A66C2] rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Linkedin className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">LinkedIn</span>
                </button>
              </div>

              {/* Copy Link Section */}
              <div className="relative">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Hoặc sao chép đường dẫn</label>
                <div className="flex items-center gap-2 p-2 border rounded-lg bg-gray-50">
                  <input
                    type="text"
                    readOnly
                    value={typeof window !== 'undefined' ? window.location.href : ''}
                    className="flex-1 bg-transparent text-sm text-gray-600 outline-none px-2"
                  />
                  <Button
                    size="sm"
                    onClick={handleCopyLink}
                    className={isCopied ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4 mr-1" /> Đã chép
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-1" /> Sao chép
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <Footer />
    </div>
  )
}