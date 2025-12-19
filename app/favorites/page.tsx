"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Heart, Loader2, ArrowRight} from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import Navbar from "@/components/navBar"

interface FavoriteHotel {
  id: number
  name: string
  address?: string
  city?: string
  rating?: number
  imageUrls?: string
  lowestPrice: number
}

export default function FavoritesPage() {
  const [hotels, setHotels] = useState<FavoriteHotel[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      const res = await api.get("/api/favorites")
      setHotels(res.data)
    } catch (error) {
      console.error("Error fetching favorites:", error)
    } finally {
      setLoading(false)
    }
  }

  // Hàm xử lý khi nhấn bỏ thích
  const handleRemoveFavorite = async (e: React.MouseEvent, hotelId: number) => {
    e.preventDefault() // Ngăn chặn click vào card cha
    e.stopPropagation()

    // Optimistic UI: Xóa khỏi giao diện ngay lập tức
    const previousHotels = [...hotels]
    setHotels(hotels.filter(h => h.id !== hotelId))

    try {
      // Gọi API toggle (vì đang thích nên gọi lại sẽ thành bỏ thích)
      await api.post(`/api/hotels/${hotelId}/favorite`)
    } catch (error) {
      // Nếu lỗi thì hoàn tác lại giao diện
      console.error("Remove error:", error)
      setHotels(previousHotels)
      alert("Có lỗi xảy ra khi bỏ yêu thích.")
    }
  }

  // Helper xử lý ảnh
  const getImageUrl = (imageUrls?: string) => {
    try {
      if (!imageUrls) return "/placeholder.svg"
      let parsed = []
      if (typeof imageUrls === 'string' && imageUrls.startsWith('[')) {
         parsed = JSON.parse(imageUrls)
      } else {
         return imageUrls // Trường hợp lưu string đơn
      }
      
      const url = parsed[0]
      if (!url) return "/placeholder.svg"
      if (url.startsWith("http")) return url
      return `/uploads/${url}`
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      return "/placeholder.svg"
    }
  }

  return (
    <div className="min-h-screen bg-white pb-10 md:mt-20">
      <Navbar />
      
      <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-red-100 rounded-full">
            <Heart className="w-6 h-6 text-red-600 fill-red-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Khách sạn yêu thích</h1>
            <p className="text-gray-500">Danh sách các địa điểm bạn đã lưu lại</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
          </div>
        ) : hotels.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Chưa có khách sạn yêu thích</h3>
            <p className="text-gray-500 mb-6">Hãy khám phá và lưu lại những nơi bạn muốn đến!</p>
            <Button onClick={() => router.push("/allHotel")}>
              Khám phá ngay
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {hotels.map((hotel) => (
              <Link href={`/viewHotel/${hotel.id}`} key={hotel.id} className="group">
                <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-200 group overflow-hidden p-0 flex flex-col h-full">
                  <div className="relative h-48 w-full overflow-hidden">
                    <Image
                      src={getImageUrl(hotel.imageUrls)}
                      alt={hotel.name}
                      fill
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    
                    {/* Nút bỏ thích */}
                    <button
                      onClick={(e) => handleRemoveFavorite(e, hotel.id)}
                      className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-colors text-red-500 hover:scale-110"
                      title="Bỏ yêu thích"
                    >
                      <Heart className="w-5 h-5 fill-current" />
                    </button>

                    <div className="absolute top-3 left-3 bg-white/90 px-2 py-1 rounded-md text-xs font-bold flex items-center shadow-sm">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" />
                      {hotel.rating?.toFixed(1) || "New"}
                    </div>
                  </div>

                  <CardContent className="p-4">
                    <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {hotel.name}
                    </h3>
                    
                    <div className="flex items-start gap-2 text-gray-500 text-sm mb-4 h-10">
                      <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{hotel.address}, {hotel.city}</span>
                    </div>

                    <div className="flex items-end justify-between mt-auto pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-500">Giá từ</p>
                        <p className="font-bold text-blue-600 text-lg">
                          {hotel.lowestPrice > 0 
                            ? hotel.lowestPrice.toLocaleString("vi-VN") + " ₫" 
                            : "Liên hệ"}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost" className="text-blue-600 hover:bg-blue-50 p-0 h-auto font-medium">
                        Xem chi tiết <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}