/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useCallback, useRef, Suspense } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import api from "@/lib/api"
import Image from "next/image"
import { Star, MapPin, Calendar, Search, Filter, Wifi, Car, Coffee, Waves, ArrowLeft, Loader2 } from "lucide-react"
import { format, addDays, isAfter, isBefore, startOfDay } from "date-fns"
import { vi } from "date-fns/locale"
import DatePicker from "@/components/date-picker"
import CitySelector from "@/components/city-selector"
import HotelSelector from "@/components/hotel-selector"

interface Hotel {
    id: string
    name: string
    imageUrls?: string[]
    address?: string
    rating?: number
    description?: string
    availableRoomsCount?: number
    totalRooms?: number
}

// Component chứa logic chính
function CityPageContent() {
    const searchParams = useSearchParams()
    const defaultCity = searchParams.get("city") || ""
    const router = useRouter()

    const [city, setCity] = useState(defaultCity)
    const [allHotels, setAllHotels] = useState<Hotel[]>([])
    const [filteredHotels, setFilteredHotels] = useState<Hotel[]>([])
    const [selectedHotel, setSelectedHotel] = useState("")
    const [checkIn, setCheckIn] = useState<Date | null>(null)
    const [checkOut, setCheckOut] = useState<Date | null>(null)
    const [loading, setLoading] = useState(false)
    const [searching, setSearching] = useState(false)

    const currentCityRef = useRef(city)
    const searchAbortControllerRef = useRef<AbortController | null>(null)

    const handleCheckInChange = (date: Date) => {
        const today = startOfDay(new Date())

        if (isBefore(date, today)) {
            setCheckIn(today)
            return
        }

        setCheckIn(date)

        if (checkOut && !isAfter(checkOut, date)) {
            setCheckOut(addDays(date, 1))
        }
    }

    const handleCheckOutChange = (date: Date) => {
        if (checkIn && !isAfter(date, checkIn)) {
            setCheckOut(addDays(checkIn, 1))
            return
        }

        setCheckOut(date)
    }

    const formatDateForAPI = (date: Date | null): string => {
        if (!date) return ''
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    useEffect(() => {
        if (!city) {
            setAllHotels([])
            setFilteredHotels([])
            currentCityRef.current = ''
            return
        }

        if (searchAbortControllerRef.current) {
            searchAbortControllerRef.current.abort()
            searchAbortControllerRef.current = null
        }

        currentCityRef.current = city

        setLoading(true)
        setFilteredHotels([])
        setSearching(false)
        
        api
            .get(`/api/hotels?city=${city}`)
            .then((res) => {
                if (currentCityRef.current !== city) {
                    console.log('⚠️ City changed during fetch, ignoring results')
                    return
                }

                const list: Hotel[] = (res.data?.hotels ?? []).map((h: any) => ({
                    id: String(h.id),
                    name: String(h.name ?? ""),
                    imageUrls: Array.isArray(h.imageUrls) ? h.imageUrls : [],
                    address: h.address ?? undefined,
                    rating: typeof h.rating === "number" ? h.rating : undefined,
                    description: h.description ?? undefined,
                    totalRooms: Array.isArray(h.rooms) ? h.rooms.length : 0,
                }))
                
                console.log(`✅ Loaded ${list.length} hotels for ${city}`)
                setAllHotels(list)
                setFilteredHotels(list)
                setSelectedHotel("")
            })
            .catch((error) => {
                console.error('❌ Error fetching hotels:', error)
                if (currentCityRef.current === city) {
                    setAllHotels([])
                    setFilteredHotels([])
                }
            })
            .finally(() => {
                if (currentCityRef.current === city) {
                    setLoading(false)
                }
            })
    }, [city])

    const searchAvailableHotels = useCallback(async () => {
        if (!checkIn || !checkOut || !city || allHotels.length === 0) {
            return
        }

        if (searchAbortControllerRef.current) {
            searchAbortControllerRef.current.abort()
        }

        const abortController = new AbortController()
        searchAbortControllerRef.current = abortController

        const searchCity = city

        setSearching(true)

        try {
            const checkInStr = formatDateForAPI(checkIn)
            const checkOutStr = formatDateForAPI(checkOut)

            console.log('🔍 Searching hotels with availability:', {
                city: searchCity,
                checkIn: checkInStr,
                checkOut: checkOutStr,
                hotelsCount: allHotels.length
            })

            const hotelsWithAvailability = await Promise.all(
                allHotels.map(async (hotel) => {
                    if (abortController.signal.aborted) {
                        throw new Error('Search cancelled')
                    }

                    try {
                        const roomsResponse = await api.get(`/api/hotels/${hotel.id}/rooms`)
                        const rooms = roomsResponse.data || []

                        const availabilityChecks = await Promise.all(
                            rooms.map(async (room: any) => {
                                if (abortController.signal.aborted) {
                                    return 0
                                }
                                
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

                        return {
                            ...hotel,
                            availableRoomsCount: availableCount,
                        }
                    } catch (error) {
                        console.error(`Error checking hotel ${hotel.id}:`, error)
                        return {
                            ...hotel,
                            availableRoomsCount: 0,
                        }
                    }
                })
            )

            if (abortController.signal.aborted) {
                console.log('⚠️ Search was cancelled')
                return
            }

            if (currentCityRef.current !== searchCity) {
                console.log('⚠️ City changed during search, ignoring results')
                return
            }

            console.log('✅ Hotels with availability:', hotelsWithAvailability)

            const availableHotels = hotelsWithAvailability.filter(
                h => (h.availableRoomsCount ?? 0) > 0
            )

            setFilteredHotels(availableHotels)

        } catch (error: any) {
            if (error?.message === 'Search cancelled') {
                console.log('🚫 Search cancelled')
                return
            }
            console.error('❌ Error searching hotels:', error)
            if (currentCityRef.current === searchCity && !abortController.signal.aborted) {
                setFilteredHotels(allHotels)
            }
        } finally {
            if (currentCityRef.current === searchCity && !abortController.signal.aborted) {
                setSearching(false)
            }
        }
    }, [checkIn, checkOut, city, allHotels])

    useEffect(() => {
        if (!checkIn || !checkOut) {
            setFilteredHotels(allHotels)
            return
        }

        if (!city || allHotels.length === 0) {
            return
        }

        searchAvailableHotels()

        return () => {
            if (searchAbortControllerRef.current) {
                searchAbortControllerRef.current.abort()
                searchAbortControllerRef.current = null
            }
        }
    }, [checkIn, checkOut, city, allHotels, searchAvailableHotels])

    useEffect(() => {
        if (city) {
            const params = new URLSearchParams(searchParams.toString())
            params.set("city", city)
            router.replace(`?${params.toString()}`)
        } else {
            router.replace("/")
        }
    }, [city, router, searchParams])

    useEffect(() => {
        if (!checkIn) {
            setCheckIn(new Date())
        }
        if (!checkOut) {
            setCheckOut(addDays(new Date(), 1))
        }
    }, [checkIn, checkOut])

    const renderStars = (rating: number) => (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.floor(rating)
                        ? "text-yellow-500 fill-yellow-500"
                        : i < rating
                            ? "text-yellow-500 fill-yellow-500 opacity-50"
                            : "text-gray-300"
                        }`}
                />
            ))}
            <span className="ml-1 text-sm font-medium text-gray-700">{rating.toFixed(1)}</span>
        </div>
    )

    const LoadingSkeleton = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                    <div className="w-full h-48 shimmer rounded-t-lg"></div>
                    <CardContent className="p-6">
                        <div className="h-6 shimmer rounded mb-3"></div>
                        <div className="h-4 shimmer rounded mb-2 w-3/4"></div>
                        <div className="h-4 shimmer rounded mb-4 w-1/2"></div>
                        <div className="h-10 shimmer rounded"></div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )

    const numberOfNights = checkIn && checkOut
        ? Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
        : 0

    const hotelsToDisplay = filteredHotels.filter(
        h => !selectedHotel || h.id === selectedHotel
    )

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-sky-50">
            {/* Hero Section with Video Background */}
            <div className="relative overflow-hidden">
                <div className="absolute top-6 left-6 z-20">
                    <Button
                        onClick={() => router.push("/")}
                        variant="ghost"
                        className="group flex items-center gap-2 bg-black/20 hover:bg-black/30 backdrop-blur-md border border-white/20 text-white hover:text-white px-4 py-2 rounded-full transition-all duration-300 font-serif shadow-lg hover:shadow-xl"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                        <span className="font-medium">Trang chủ</span>
                    </Button>
                </div>

                <video
                    key={city}
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                >
                    <source src="/Intro.mp4" type="video/mp4" />
                </video>

                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-white">
                    <div className="text-center">
                        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 drop-shadow-lg">
                            Khám phá khách sạn tuyệt vời tại {city || "Việt Nam"}
                        </h1>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto drop-shadow-md">
                            Đặt ngay để nhận ưu đãi tốt nhất! Trải nghiệm dịch vụ đẳng cấp với giá tốt nhất.
                        </p>
                    </div>
                </div>
            </div>

            {/* Search Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
                <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="uniform-box">
                                <CitySelector
                                    value={city}
                                    onChange={setCity}
                                    label="Thành phố"
                                    icon={<MapPin className="w-4 h-4 text-sky-600" />}
                                />
                            </div>

                            <div className="uniform-box">
                                <HotelSelector
                                    value={selectedHotel}
                                    onChange={setSelectedHotel}
                                    hotels={allHotels.map(h => ({
                                        id: h.id,
                                        name: h.name,
                                        imageUrls: h.imageUrls,
                                        address: h.address,
                                        rating: h.rating,
                                        description: h.description,
                                        rooms: []
                                    }))}
                                    label="Khách sạn"
                                    icon={<Filter className="w-4 h-4 text-sky-600" />}
                                    disabled={!allHotels.length}
                                />
                            </div>

                            <div className="uniform-box">
                                <DatePicker
                                    selected={checkIn}
                                    onChange={handleCheckInChange}
                                    minDate={new Date()}
                                    placeholder="Chọn ngày nhận phòng"
                                    label="Nhận phòng"
                                    icon={<Calendar className="w-4 h-4 text-sky-600" />}
                                />
                            </div>

                            <div className="uniform-box">
                                <DatePicker
                                    selected={checkOut}
                                    onChange={handleCheckOutChange}
                                    minDate={checkIn ? addDays(checkIn, 1) : addDays(new Date(), 1)}
                                    placeholder="Chọn ngày trả phòng"
                                    label="Trả phòng"
                                    icon={<Calendar className="w-4 h-4 text-sky-600" />}
                                />
                            </div>
                        </div>

                        {searching && (
                            <div className="mt-4 text-center">
                                <div className="inline-flex items-center gap-2 text-sky-600">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-sky-600"></div>
                                    <span className="text-sm font-medium">Đang tìm phòng trống...</span>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Results Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {loading ? (
                    <LoadingSkeleton />
                ) : hotelsToDisplay.length > 0 ? (
                    <>
                        <div className="mb-8">
                            <h2 className="font-serif text-2xl font-bold text-gray-800 mb-2">
                                {checkIn && checkOut ? 'Khách sạn có phòng trống' : 'Khách sạn'} tại {city}
                            </h2>
                            <p className="text-gray-600">
                                Tìm thấy {hotelsToDisplay.length} khách sạn
                                {checkIn && checkOut && (
                                    <span className="ml-2 text-sky-600 font-medium">
                                        từ {format(checkIn, "dd/MM/yyyy", { locale: vi })} đến{" "}
                                        {format(checkOut, "dd/MM/yyyy", { locale: vi })}
                                        {numberOfNights > 0 && ` (${numberOfNights} đêm)`}
                                    </span>
                                )}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {hotelsToDisplay.map((hotel) => {
                                const availableCount = hotel.availableRoomsCount ?? 0
                                const hasRoom = availableCount > 0

                                return (
                                    <Card key={hotel.id} className="overflow-hidden p-0 border-0 shadow-lg hotel-card-hover bg-white">
                                        <div className="relative">
                                            <Image
                                                src={hotel.imageUrls?.[0] || "/placeholder.svg?height=240&width=400&query=luxury hotel room"}
                                                alt={hotel.name}
                                                width={400}
                                                height={240}
                                                className="w-full h-48 object-cover"
                                            />
                                            <div className="absolute top-4 right-4">
                                                <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-semibold text-gray-800">
                                                    {checkIn && checkOut ? (
                                                        hasRoom ? (
                                                            <span className="text-green-600">Còn {availableCount} phòng</span>
                                                        ) : (
                                                            <span className="text-red-500">Hết phòng</span>
                                                        )
                                                    ) : (
                                                        <span className="text-blue-600">{hotel.totalRooms || 0} phòng</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <CardContent className="p-6">
                                            <div className="mb-3">
                                                <h3 className="font-serif text-xl font-bold text-gray-800 mb-2 line-clamp-1">{hotel.name}</h3>
                                                {typeof hotel.rating === "number" && renderStars(hotel.rating)}
                                            </div>

                                            {hotel.address && (
                                                <div className="flex items-start gap-2 mb-3">
                                                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                                    <p className="text-gray-600 text-sm line-clamp-2">{hotel.address}</p>
                                                </div>
                                            )}

                                            {hotel.description && (
                                                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{hotel.description}</p>
                                            )}

                                            <div className="flex items-center gap-4 mb-4 text-gray-500">
                                                <Wifi className="w-4 h-4" />
                                                <Car className="w-4 h-4" />
                                                <Coffee className="w-4 h-4" />
                                                <Waves className="w-4 h-4" />
                                            </div>

                                            <Button
                                                className={`w-full font-serif font-semibold py-3 rounded-lg transition-all duration-200 ${checkIn && checkOut
                                                        ? hasRoom
                                                            ? "bg-sky-600 hover:bg-sky-700 text-white shadow-md hover:shadow-lg"
                                                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                        : "bg-sky-600 hover:bg-sky-700 text-white shadow-md hover:shadow-lg"
                                                    }`}
                                                disabled={!!checkIn && !!checkOut && !hasRoom}
                                                onClick={() => router.push(`/viewHotel/${hotel.id}`)}
                                            >
                                                {checkIn && checkOut
                                                    ? hasRoom
                                                        ? "Xem Ngay"
                                                        : "Không còn phòng"
                                                    : "Xem Ngay"
                                                }
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>
                    </>
                ) : city && checkIn && checkOut ? (
                    <div className="text-center py-16">
                        <div className="max-w-md mx-auto">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <Search className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">
                                Không tìm thấy phòng trống
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Hiện tại không có khách sạn nào tại {city} có phòng trống
                                từ {format(checkIn, "dd/MM/yyyy", { locale: vi })}
                                đến {format(checkOut, "dd/MM/yyyy", { locale: vi })}.
                            </p>
                            <p className="text-gray-600">
                                Vui lòng thử chọn ngày khác hoặc tìm kiếm thành phố khác.
                            </p>
                        </div>
                    </div>
                ) : city ? (
                    <div className="text-center py-16">
                        <div className="max-w-md mx-auto">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <Search className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">Không tìm thấy khách sạn</h3>
                            <p className="text-gray-600">
                                Hiện tại chưa có khách sạn nào tại {city}. Vui lòng thử tìm kiếm thành phố khác.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="max-w-md mx-auto">
                            <div className="w-24 h-24 mx-auto mb-6 bg-sky-100 rounded-full flex items-center justify-center">
                                <MapPin className="w-12 h-12 text-sky-600" />
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">Chọn thành phố để bắt đầu</h3>
                            <p className="text-gray-600">Hãy chọn thành phố bạn muốn tìm khách sạn để xem các lựa chọn tuyệt vời.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

// Component chính với Suspense
export default function CityPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-linear-to-br from-sky-50 via-white to-sky-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
            </div>
        }>
            <CityPageContent />
        </Suspense>
    )
}