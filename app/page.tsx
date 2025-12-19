/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Star,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Waves,
  X,
} from "lucide-react"
import Image from "next/image"
import api from "@/lib/api"
import toast from "react-hot-toast"
import HeroSection from "@/components/HeroSection"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"

// ===== HÀM NORMALIZE GIỮ NGUYÊN =====
const removeVietnameseTones = (str: string): string => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

const normalizeSearchString = (str: string): string => {
  return removeVietnameseTones(str)
    .toLowerCase()
    .replace(/\s+/g, '')
}

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
}

interface Hotels {
  id: string
  name: string
  address: string
  city: string
  rating: number
  imageUrls?: string[]
  availableRoomsCount?: number
  totalRooms?: number
}

interface Rooms {
  id: string
  roomType: string
  imageUrls?: string[]
  price: number
  promotionsApplied: {
    id: string
    promotion: {
      id: string
      description: string
      discount: number
    }
  }[]
}

interface SearchData {
  destination: string
  checkIn: Date | null
  checkOut: Date | null
}

export default function HomePage() {
  const [hotels, setHotels] = useState<Hotels[]>([])
  const [rooms, setRooms] = useState<Rooms[]>([])
  const [loading, setLoading] = useState(true)
  const [searchData, setSearchData] = useState<SearchData | null>(null)
  const [searchResults, setSearchResults] = useState<Hotels[]>([])
  const [searching, setSearching] = useState(false)
  const router = useRouter()
  const searchResultsRef = useRef<HTMLDivElement>(null)

  const formatDateForAPI = (date: Date | null): string => {
    if (!date) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const fetchHotels = async () => {
    try {
      const res = await api.get(`/api/hotels`)
      setHotels(res.data.hotels || [])
    } catch (error: any) {
      console.error("Failed to fetch hotels", error)
      toast.error("Failed to load hotels")
    }
  }

  const fetchRooms = async () => {
    try {
      setLoading(true)
      const res = await api.get(`/api/rooms`)
      setRooms(res.data.rooms)
    } catch (error: any) {
      console.error("Failed to fetch rooms", error)
      const errorMessage = error.response?.data?.error || "Failed to load rooms"
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchHotels(), fetchRooms()])
      setLoading(false)
    }
    loadData()
  }, [])

  const handleSearch = async (data: SearchData) => {
    if (!data.destination && !data.checkIn && !data.checkOut) {
      toast.error("Vui lòng nhập ít nhất một tiêu chí tìm kiếm")
      return
    }
    setSearchData(data)
    setSearching(true)
    try {
      const city = data.destination.split(',')[0].trim()
      let filteredHotels = hotels
      if (city) {
        const normalizedSearchCity = normalizeSearchString(city)
        filteredHotels = hotels.filter(h => {
          if (!h.city) return false
          const normalizedHotelCity = normalizeSearchString(h.city)
          return normalizedHotelCity.includes(normalizedSearchCity)
        })
      }
      let finalResults: Hotels[] = []
      if (data.checkIn && data.checkOut && filteredHotels.length > 0) {
        const checkInStr = formatDateForAPI(data.checkIn)
        const checkOutStr = formatDateForAPI(data.checkOut)
        const hotelsWithAvailability = await Promise.all(
          filteredHotels.map(async (hotel) => {
            try {
              const roomsResponse = await api.get(`/api/hotels/${hotel.id}/rooms`)
              const hotelRooms = roomsResponse.data || []
              const availabilityChecks = await Promise.all(
                hotelRooms.map(async (room: any) => {
                  try {
                    const availRes = await api.get(
                      `/api/rooms/${room.id}/available?checkIn=${checkInStr}&checkOut=${checkOutStr}`
                    )
                    return availRes.data.available ? 1 : 0
                  } catch {
                    return 0
                  }
                })
              )
              const availableCount = availabilityChecks.reduce((sum, val) => sum + val, 0)
              return { ...hotel, availableRoomsCount: availableCount, totalRooms: hotelRooms.length }
            } catch (error) {
              return { ...hotel, availableRoomsCount: 0, totalRooms: 0 }
            }
          })
        )
        finalResults = hotelsWithAvailability.filter(h => (h.availableRoomsCount ?? 0) > 0)
      } else {
        const hotelsWithRoomCount = await Promise.all(
          filteredHotels.map(async (hotel) => {
            try {
              const roomsResponse = await api.get(`/api/hotels/${hotel.id}/rooms`)
              return { ...hotel, totalRooms: roomsResponse.data?.length || 0 }
            } catch {
              return { ...hotel, totalRooms: 0 }
            }
          })
        )
        finalResults = hotelsWithRoomCount
      }
      setSearchResults(finalResults)
      if (finalResults.length === 0) {
        toast.error("Không tìm thấy khách sạn phù hợp")
      } else {
        toast.success(`Tìm thấy ${finalResults.length} khách sạn`)
      }
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (error) {
      toast.error("Có lỗi xảy ra khi tìm kiếm")
    } finally {
      setSearching(false)
    }
  }

  const clearSearch = () => {
    setSearchData(null)
    setSearchResults([])
  }

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < Math.floor(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`}
        />
      ))}
    </div>
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F4C81]"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-[#333]">
      <Navbar transparent={!searchData} />
      <div>
        <HeroSection onSearch={handleSearch} />

        <AnimatePresence>
          {searchData && (
            <motion.section
              ref={searchResultsRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white"
            >
              <div className="max-w-7xl mx-auto py-12 px-4">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-bold">Kết quả tìm kiếm</h2>
                  <Button variant="ghost" onClick={clearSearch}>
                    <X className="mr-2 h-4 w-4" /> Đóng
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {searchResults.map(hotel => (
                    <div
                      key={hotel.id}
                      className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition"
                      onClick={() => router.push(`/viewHotel/${hotel.id}`)}
                    >
                      <div className="relative h-64">
                        <Image
                          src={hotel.imageUrls?.[0] || "/placeholder.svg"}
                          fill
                          alt={hotel.name}
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-xl">{hotel.name}</h3>
                        <div className="flex justify-between items-center mt-2">
                          {renderStars(hotel.rating)}
                          <span className="text-sm text-blue-600 font-semibold">
                            {hotel.totalRooms || hotel.availableRoomsCount} phòng
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <motion.section
          className="py-16 px-4"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-black font-medium mb-2 text-xl uppercase tracking-wide">
                Về chúng tôi
              </h3>
              <h2 className="text-3xl md:text-5xl font-serif">
                <span className="bg-linear-to-r from-[#0F4C81] to-[#8C8A1D] bg-clip-text text-transparent font-bold">
                  NEW LIFE Fellowship
                </span>
              </h2>
            </div>

            <div className="flex flex-col md:flex-row justify-center items-center gap-20 mb-8">
              <div className="relative w-full md:w-145 h-120 rounded-[30px] overflow-hidden shadow-xl">
                <Image
                  src={
                    hotels[0]?.imageUrls?.[0] ||
                    "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1000&auto=format&fit=crop"
                  }
                  alt="Hotel exterior"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative w-full md:w-145 h-120 rounded-[30px] overflow-hidden shadow-xl">
                <Image
                  src={
                    hotels[1]?.imageUrls?.[0] ||
                    "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=1000&auto=format&fit=crop"
                  }
                  alt="Hotel interior"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <p className="text-black mb-8 text-2xl max-w-7xl mx-auto leading-relaxed text-left px-4">
              Điểm dừng chân lý tưởng cho kỳ nghỉ, công tác hay hành trình khám phá. Với không gian
              sang trọng, dịch vụ chu đáo và vị trí thuận lợi tại Đà Nẵng, chúng tôi cam kết mang đến
              sự hài lòng và trải nghiệm đáng nhớ cho mọi du khách.
            </p>

            <div className="flex justify-end">
              <Button
                variant="outline"
                className="rounded-full px-6 py-3 border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                onClick={() => router.push('/about')}
              >
                Tìm hiểu thêm
              </Button>
            </div>
          </div>
        </motion.section>

        <motion.section
          className="py-12 px-4 bg-white"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-black uppercase tracking-wide">
                Khách sạn nổi tiếng
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {hotels.slice(0, 6).map((hotel) => (
                <div
                  key={hotel.id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group"
                  onClick={() => router.push(`/viewHotel/${hotel.id}`)}
                >
                  <div className="relative h-64 w-full overflow-hidden">
                    <Image
                      src={hotel.imageUrls?.[0] || "/placeholder.svg"}
                      alt={hotel.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-black text-xl mb-2 text-center">{hotel.name}</h3>
                    <div className="flex justify-center">{renderStars(hotel.rating)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                className="rounded-full px-6 py-3 border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                onClick={() => router.push('/allHotel')}
              >
                Tìm hiểu thêm
              </Button>
            </div>
          </div>
        </motion.section>

        <motion.section
          className="py-16 px-4"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-left mb-12">
              <h2 className="text-3xl uppercase">
                <span className="bg-linear-to-r from-[#0F4C81] to-[#8C8A1D] bg-clip-text text-transparent font-medium">CÁC LOẠI PHÒNG</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="relative h-95 w-full rounded-4xl overflow-hidden shadow-lg">
                  <Image
                    src={rooms[0]?.imageUrls?.[0] || "/placeholder.svg"}
                    alt="Phòng đôi"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex items-start justify-center h-70">
                  <p className="text-xl md:text-2xl text-gray-700 italic text-left px-4 leading-relaxed">
                    &quot;{rooms[1]?.roomType || "Phòng đơn"} &mdash; Không gian riêng tư, thoải mái
                    cho một hành trình&quot;
                  </p>
                </div>
                <div className="-mt-40">
                  <Button
                    className="bg-linear-to-r from-[#0F4C81] to-[#5a8dee] hover:from-[#0a3d6b] hover:to-[#4a7dde] text-white rounded-lg px-8 py-6 text-lg font-semibold shadow-lg transition-all duration-300 hover:scale-105 w-full md:w-auto"
                    onClick={() => router.push('/allRoom')}
                  >
                    ĐẶT PHÒNG NGAY
                  </Button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-end justify-center h-70">
                  <p className="text-xl md:text-2xl text-gray-700 italic text-right px-4 leading-relaxed">
                    &quot;{rooms[0]?.roomType || "Phòng đôi"} &mdash; ấm áp, tiện nghi, thư giãn & tận
                    hưởng&quot;
                  </p>
                </div>

                <div className="relative h-100 w-full rounded-4xl overflow-hidden shadow-lg">
                  <Image
                    src={rooms[1]?.imageUrls?.[0] || rooms[0]?.imageUrls?.[1] || "/placeholder.svg"}
                    alt="Phòng đơn"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          className="py-16 px-4 bg-white"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-center text-3xl font-medium bg-linear-to-r from-[#0F4C81] to-[#8C8A1D] bg-clip-text text-transparent uppercase mb-12 tracking-wide">
              CÁC DỊCH VỤ CỦA CHÚNG TÔI
            </h2>

            <div className="flex flex-wrap justify-center gap-12 md:gap-30">
              {[
                { icon: Wifi, label: "WIFI Miễn Phí" },
                { icon: Car, label: "Miễn Phí Đỗ Xe" },
                { icon: Coffee, label: "Dịch Vụ Bữa Sáng" },
                { icon: Dumbbell, label: "Phòng Tập Gym" },
                { icon: Waves, label: "Hồ Bơi" },
                { icon: Star, label: "Dịch Vụ 5 Sao" },
              ].map((service, index) => (
                <div key={index} className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-linear-to-br from-pink-100 to-pink-50 flex items-center justify-center text-pink-400 shadow-md hover:shadow-lg hover:scale-110 transition-all duration-300 cursor-pointer">
                    <service.icon size={28} />
                  </div>
                  <span className="text-sm font-medium text-gray-600 uppercase tracking-tight">
                    {service.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>
        <Footer/>
      </div>
    </div>
  )
}