/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect, useCallback, useRef, useMemo, Suspense } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import api from "@/lib/api"
import Image from "next/image"
import {
    Star,
    MapPin,
    Calendar,
    Search,
    Filter,
    SlidersHorizontal,
    X,
    ChevronDown,
    Loader2,
    Utensils,
    Wifi,
    ParkingCircle,
    Snowflake,
    HelpCircle,
    Waves,
} from "lucide-react"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
    format,
    addDays,
    isAfter,
    isBefore,
    startOfDay,
    isSameDay
} from "date-fns"
import { vi } from "date-fns/locale"
import DatePicker from "@/components/date-picker"
import CitySelector from "@/components/city-selector"
import HotelSelector from "@/components/hotel-selector"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"

// --- Constants & Types ---
const HOTELS_PER_PAGE = 10

interface HotelAmenity {
    amenity: {
        id: number
        amenityName: string
        icon?: string
    }
}

interface Hotel {
    id: string
    name: string
    imageUrls?: string[]
    address?: string
    city?: string
    rating?: number
    reviewCount?: number
    averageRating?: number
    availableRoomsCount?: number
    totalRooms?: number
    minPrice?: number
    maxPrice?: number
    amenities?: HotelAmenity[]
}

const getAmenityIcon = (iconName: string) => {
    const normalizeName = (icon: string) =>
        icon.charAt(0).toUpperCase() + icon.slice(1)
    const iconKey = normalizeName(iconName)

    const customIcons: Record<string, LucideIcon> = {
        pool: Waves,
        wifi: Wifi,
        restaurant: Utensils,
        parking: ParkingCircle,
        airconditioning: Snowflake,
    }

    const IconComponent = (customIcons[iconName.toLowerCase()] ||
        LucideIcons[iconKey as keyof typeof LucideIcons] ||
        HelpCircle) as LucideIcon
    return IconComponent
}

// --- Component con xử lý URL params ---
function AllHotelsContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [city, setCity] = useState("")
    const [selectedHotel, setSelectedHotel] = useState("")
    const [checkIn, setCheckIn] = useState<Date | null>(null)
    const [checkOut, setCheckOut] = useState<Date | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [minRating, setMinRating] = useState<number>(0)
    const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
        min: 0,
        max: 10000000,
    })
    const [sortBy, setSortBy] = useState<string>("name")

    const [allHotels, setAllHotels] = useState<Hotel[]>([])
    const [hotelsWithAvailability, setHotelsWithAvailability] = useState<Hotel[]>([])
    const [filteredHotels, setFilteredHotels] = useState<Hotel[]>([])

    const [loading, setLoading] = useState(false)
    const [searching, setSearching] = useState(false)
    const [showFilters, setShowFilters] = useState(false)
    const [hotelsToShow, setHotelsToShow] = useState(HOTELS_PER_PAGE)

    const [isUrlParsed, setIsUrlParsed] = useState(false)

    const searchAbortControllerRef = useRef<AbortController | null>(null)
    const initialLoadDoneRef = useRef(false)

    // --- Date Handlers ---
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
        if (!date) return ""
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, "0")
        const day = String(date.getDate()).padStart(2, "0")
        return `${year}-${month}-${day}`
    }

    // --- Data Fetching (Initial Load) ---
    useEffect(() => {
        if (initialLoadDoneRef.current) return

        setLoading(true)

        api.get("/api/hotels")
            .then(async (res) => {
                const hotels: Hotel[] = (res.data?.hotels ?? []).map((h: any) => ({
                    id: String(h.id),
                    name: String(h.name ?? ""),
                    imageUrls: Array.isArray(h.imageUrls) ? h.imageUrls : [],
                    address: h.address ?? undefined,
                    city: h.city ?? undefined,
                    rating: typeof h.rating === "number" ? h.rating : undefined,
                    totalRooms: Array.isArray(h.rooms) ? h.rooms.length : 0,
                    amenities: Array.isArray(h.amenities) ? h.amenities : [],
                }))

                const hotelsWithDetails = await Promise.all(
                    hotels.map(async (hotel) => {
                        try {
                            const roomsRes = await api.get(`/api/hotels/${hotel.id}/rooms`)
                            const rooms = roomsRes.data || []
                            const prices = rooms
                                .map((r: any) => r.price)
                                .filter((p: any) => typeof p === "number")

                            let averageRating = hotel.rating
                            let reviewCount = 0

                            try {
                                const reviewsRes = await api.get(`/api/hotels/${hotel.id}/reviews`)
                                const reviewData = reviewsRes.data || {}

                                reviewCount = reviewData.totalReviews || 0
                                averageRating = reviewData.averageRating || hotel.rating
                            } catch (error) {
                                // No reviews
                            }

                            return {
                                ...hotel,
                                minPrice: prices.length > 0 ? Math.min(...prices) : undefined,
                                maxPrice: prices.length > 0 ? Math.max(...prices) : undefined,
                                averageRating,
                                reviewCount,
                            }
                        } catch (error) {
                            console.error(`Error loading details for hotel ${hotel.id}:`, error)
                            return hotel
                        }
                    })
                )

                setAllHotels(hotelsWithDetails)
                setHotelsWithAvailability(hotelsWithDetails)
                initialLoadDoneRef.current = true
            })
            .catch((error) => {
                console.error("Error fetching hotels:", error)
                setAllHotels([])
                setHotelsWithAvailability([])
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    // --- EFFECT 1: Read URL params ---
    useEffect(() => {
        if (isUrlParsed) return

        const urlCity = searchParams.get('city')
        const urlCheckIn = searchParams.get('checkin')
        const urlCheckOut = searchParams.get('checkout')
        const today = startOfDay(new Date())

        let checkInFromUrl: Date | null = null
        let checkOutFromUrl: Date | null = null

        if (urlCity) {
            setCity(urlCity)
        }

        if (urlCheckIn) {
            try {
                const date = new Date(urlCheckIn)
                if (!isNaN(date.getTime())) {
                    const normalizedDate = startOfDay(date)

                    if (isAfter(normalizedDate, today) || isSameDay(normalizedDate, today)) {
                        checkInFromUrl = normalizedDate
                    } else {
                        checkInFromUrl = today
                    }
                    setCheckIn(checkInFromUrl)
                }
            } catch (e) {
                console.error("Invalid checkin date in URL:", urlCheckIn)
            }
        }

        if (urlCheckOut && (checkInFromUrl || checkIn)) {
            const referenceCheckIn = checkInFromUrl || checkIn || today
            const minCheckout = startOfDay(addDays(referenceCheckIn, 1))

            try {
                const date = new Date(urlCheckOut)
                if (!isNaN(date.getTime())) {
                    const normalizedDate = startOfDay(date)

                    if (isAfter(normalizedDate, minCheckout) || isSameDay(normalizedDate, minCheckout)) {
                        checkOutFromUrl = normalizedDate
                    } else {
                        checkOutFromUrl = minCheckout
                    }
                    setCheckOut(checkOutFromUrl)
                }
            } catch (e) {
                console.error("Invalid checkout date in URL:", urlCheckOut)
            }
        }

        setIsUrlParsed(true)
    }, [searchParams, isUrlParsed, checkIn])

    // --- EFFECT 2: Initial Date Setting ---
    useEffect(() => {
        if (!isUrlParsed) return

        const today = startOfDay(new Date())

        if (!checkIn) {
            setCheckIn(today)
        }
        if (!checkOut) {
            const finalCheckIn = checkIn || today
            setCheckOut(startOfDay(addDays(finalCheckIn, 1)))
        }
    }, [isUrlParsed, checkIn, checkOut])

    // --- Availability Search ---
    const searchAvailableHotels = useCallback(async () => {
        if (!checkIn || !checkOut || allHotels.length === 0) {
            return
        }

        if (searchAbortControllerRef.current) {
            searchAbortControllerRef.current.abort()
        }

        const abortController = new AbortController()
        searchAbortControllerRef.current = abortController

        setSearching(true)

        try {
            const checkInStr = formatDateForAPI(checkIn)
            const checkOutStr = formatDateForAPI(checkOut)

            const hotelsWithAvailability = await Promise.all(
                allHotels.map(async (hotel) => {
                    if (abortController.signal.aborted) {
                        throw new Error("Search cancelled")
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
                        return {
                            ...hotel,
                            availableRoomsCount: 0,
                        }
                    }
                })
            )

            if (abortController.signal.aborted) {
                return
            }

            setHotelsWithAvailability(hotelsWithAvailability)
        } catch (error: any) {
            if (error?.message === "Search cancelled") {
                return
            }
            console.error("Error searching hotels:", error)
        } finally {
            setSearching(false)
        }
    }, [checkIn, checkOut, allHotels])

    // --- Effect to trigger availability search ---
    useEffect(() => {
        if (!checkIn || !checkOut) {
            setHotelsWithAvailability(allHotels)
            return
        }

        if (allHotels.length === 0) {
            return
        }

        setHotelsToShow(HOTELS_PER_PAGE)
        searchAvailableHotels()

        return () => {
            if (searchAbortControllerRef.current) {
                searchAbortControllerRef.current.abort()
                searchAbortControllerRef.current = null
            }
        }
    }, [checkIn, checkOut, allHotels.length, searchAvailableHotels])

    // --- Filtering and Sorting Logic ---
    useEffect(() => {
        const sourceHotels = checkIn && checkOut ? hotelsWithAvailability : allHotels
        let filtered = [...sourceHotels]

        if (city) {
            filtered = filtered.filter(
                (h) =>
                    h.city?.toLowerCase().includes(city.toLowerCase()) ||
                    h.city === city
            )
        }

        if (selectedHotel) {
            filtered = filtered.filter((h) => h.id === selectedHotel)
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            filtered = filtered.filter(
                (h) =>
                    h.name.toLowerCase().includes(query) ||
                    h.address?.toLowerCase().includes(query) ||
                    h.city?.toLowerCase().includes(query)
            )
        }

        if (minRating > 0) {
            filtered = filtered.filter((h) => {
                const hotelRating = h.averageRating ?? h.rating ?? 0
                return hotelRating >= minRating
            })
        }

        filtered = filtered.filter((h) => {
            const min = h.minPrice ?? 0
            const max = h.maxPrice ?? (priceRange.max === 10000000 ? Infinity : 0)

            const priceMin = priceRange.min
            const priceMax = priceRange.max === 10000000 ? Infinity : priceRange.max

            return min <= priceMax && (max >= priceMin || max === 0)
        })

        if (checkIn && checkOut) {
            filtered = filtered.filter((h) => (h.availableRoomsCount ?? 0) > 0)
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case "rating":
                    const ratingA = a.averageRating ?? a.rating ?? 0
                    const ratingB = b.averageRating ?? b.rating ?? 0
                    return ratingB - ratingA
                case "reviews":
                    return (b.reviewCount ?? 0) - (a.reviewCount ?? 0)
                case "price-low":
                    return (a.minPrice ?? Infinity) - (b.minPrice ?? Infinity)
                case "price-high":
                    return (b.maxPrice ?? 0) - (a.maxPrice ?? 0)
                case "popular":
                    const popularityA =
                        (a.averageRating ?? a.rating ?? 0) * 0.7 + (a.reviewCount ?? 0) * 0.3
                    const popularityB =
                        (b.averageRating ?? b.rating ?? 0) * 0.7 + (b.reviewCount ?? 0) * 0.3
                    return popularityB - popularityA
                case "name":
                default:
                    return a.name.localeCompare(b.name, "vi")
            }
        })

        setFilteredHotels(filtered)
    }, [
        allHotels,
        hotelsWithAvailability,
        city,
        selectedHotel,
        searchQuery,
        minRating,
        priceRange,
        sortBy,
        checkIn,
        checkOut,
    ])

    // --- Utility Functions ---
    const formatCurrency = (amount: number | undefined) => {
        if (amount === undefined) return "Liên hệ"
        return `${amount.toLocaleString("vi-VN")}₫`
    }

    const numberOfNights = useMemo(
        () =>
            checkIn && checkOut
                ? Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
                : 0,
        [checkIn, checkOut]
    )

    const clearAllFilters = () => {
        setCity("")
        setSelectedHotel("")
        setSearchQuery("")
        setMinRating(0)
        setPriceRange({ min: 0, max: 10000000 })
        setSortBy("name")
    }

    const activeFiltersCount = useMemo(
        () =>
            [
                city,
                selectedHotel,
                searchQuery,
                minRating > 0,
                priceRange.min > 0 || priceRange.max < 10000000,
            ].filter(Boolean).length,
        [city, selectedHotel, searchQuery, minRating, priceRange]
    )

    // --- Pagination Logic ---
    const displayedHotels = useMemo(
        () => filteredHotels.slice(0, hotelsToShow),
        [filteredHotels, hotelsToShow]
    )

    const handleLoadMore = () => {
        setHotelsToShow((prev) => prev + HOTELS_PER_PAGE)
    }

    // --- Renderers ---
    const LoadingSkeleton = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden shadow-lg border-gray-100 h-full">
                    <CardContent className="p-0 flex flex-col md:flex-row h-full">
                        <div className="md:w-5/12 lg:w-4/12 h-48 md:h-auto shimmer rounded-t-lg md:rounded-l-lg md:rounded-t-none shrink-0"></div>
                        <div className="p-4 md:p-6 grow flex flex-col justify-between">
                            <div className="space-y-3">
                                <div className="h-6 shimmer rounded w-3/4"></div>
                                <div className="h-4 shimmer rounded w-1/2"></div>
                                <div className="h-4 shimmer rounded w-5/6"></div>
                            </div>
                            <div className="mt-4 space-y-2 shrink-0 pt-4 border-t">
                                <div className="h-4 shimmer rounded w-1/3"></div>
                                <div className="h-10 shimmer rounded"></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )

    const HotelItem = ({ hotel }: { hotel: Hotel }) => {
        const availableCount = hotel.availableRoomsCount ?? 0
        const hasRoom = availableCount > 0
        const showAvailability = checkIn && checkOut
        const rating = hotel.averageRating ?? hotel.rating

        return (
            <Card
                className={`overflow-hidden p-0 border shadow-lg transition-all duration-300 h-full ${showAvailability && !hasRoom ? "opacity-60 grayscale" : "hover:shadow-xl"
                    } bg-white`}
            >
                <CardContent className="p-0 flex flex-col md:flex-row h-full">
                    <div className="relative md:w-5/12 lg:w-4/12 shrink-0">
                        <Image
                            src={
                                hotel.imageUrls?.[0] ||
                                "/placeholder.svg?height=300&width=300&query=luxury hotel view"
                            }
                            alt={hotel.name}
                            width={300}
                            height={300}
                            className="w-full h-48 md:h-full object-cover rounded-t-lg md:rounded-t-none md:rounded-l-lg"
                        />
                        <div className="absolute inset-0 bg-black/20"></div>

                        {(rating || hotel.reviewCount) && (
                            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-2 flex items-center shadow-md">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />
                                <div className="flex flex-col text-sm leading-none">
                                    <span className="font-bold text-gray-800">
                                        {(rating ?? 0).toFixed(1)}
                                    </span>
                                    {hotel.reviewCount !== undefined && (
                                        <span className="text-xs text-gray-500 mt-0.5">
                                            ({hotel.reviewCount} đánh giá)
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {hotel.city && (
                            <div className="absolute top-3 left-3">
                                <div className="bg-sky-600/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold text-white shadow-md">
                                    {hotel.city}
                                </div>
                            </div>
                        )}

                        <div className="absolute top-3 right-3">
                            <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold shadow-md">
                                {showAvailability ? (
                                    hasRoom ? (
                                        <span className="text-green-600">
                                            Còn {availableCount} phòng
                                        </span>
                                    ) : (
                                        <span className="text-red-500">Hết phòng</span>
                                    )
                                ) : (
                                    <span className="text-blue-600">
                                        {hotel.totalRooms || 0} phòng
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 md:p-6 grow md:w-7/12 lg:w-8/12 flex flex-col justify-between">
                        <div className="grow">
                            <h3 className="font-serif text-2xl font-bold text-gray-800 mb-2 line-clamp-1">
                                {hotel.name}
                            </h3>
                            {hotel.address && (
                                <div className="flex items-start gap-2 mb-3">
                                    <MapPin className="w-4 h-4 text-gray-500 mt-1 shrink-0" />
                                    <p className="text-gray-600 text-sm line-clamp-2">
                                        {hotel.address}
                                    </p>
                                </div>
                            )}

                            {hotel.minPrice && (
                                <div className="mb-4">
                                    <p className="text-sm text-gray-500">Giá từ</p>
                                    <p className="text-3xl font-bold text-sky-600">
                                        {formatCurrency(hotel.minPrice)}
                                        <span className="text-base font-normal text-gray-500">
                                            /đêm
                                        </span>
                                    </p>
                                </div>
                            )}

                            {hotel.amenities && hotel.amenities.length > 0 && (
                                <div className="mb-4">
                                    <p className="text-sm font-medium text-gray-700 mb-2">
                                        Tiện nghi nổi bật:
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {hotel.amenities.slice(0, 4).map((amenity, idx) => {
                                            const IconComponent = getAmenityIcon(
                                                amenity.amenity.icon || ""
                                            )
                                            return (
                                                <div
                                                    key={idx}
                                                    className="px-3 py-1 text-xs rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center gap-1.5"
                                                    title={amenity.amenity.amenityName}
                                                >
                                                    <IconComponent className="w-3 h-3 shrink-0" />
                                                    <span>{amenity.amenity.amenityName}</span>
                                                </div>
                                            )
                                        })}
                                        {hotel.amenities.length > 4 && (
                                            <span className="text-xs text-gray-500">
                                                +{hotel.amenities.length - 4} tiện nghi khác
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end items-center gap-4 shrink-0">
                            <Button
                                className={`font-serif font-semibold py-3 rounded-lg transition-all duration-200 px-8 ${showAvailability && !hasRoom
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-sky-600 hover:bg-sky-700 text-white shadow-md hover:shadow-lg"
                                    }`}
                                disabled={!!(showAvailability && !hasRoom)}
                                onClick={() => router.push(`/viewHotel/${hotel.id}`)}
                            >
                                {showAvailability
                                    ? hasRoom
                                        ? "Xem Phòng"
                                        : "Đã hết phòng"
                                    : "Xem Ngay"}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-sky-50 via-white to-sky-50">
            <Navbar />

            {/* Banner/Header */}
            <div className="relative overflow-hidden h-125">
                <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                >
                    <source src="/Intro.mp4" type="video/mp4" />
                </video>

                <div className="absolute inset-0 bg-linear-to-r from-black/60 via-black/40 to-black/60"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-center text-white">
                    <div className="text-center pt-20">
                        <h1 className="text-4xl md:text-7xl font-medium italic mb-4 drop-shadow-lg">
                            Khám phá tất cả khách sạn
                        </h1>
                        <p className="text-2xl text-white/90 max-w-4xl italic mx-auto drop-shadow-md">
                            Đặt ngay để nhận ưu đãi tốt nhất! Trải nghiệm dịch vụ với giá tốt nhất
                        </p>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
                <Card className="shadow-2xl border-0 bg-white/60 backdrop-blur-sm">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                            <div className="lg:col-span-2 md:mt-1">
                                <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <Search className="w-4 h-4 text-sky-600" />
                                    Tìm kiếm
                                </Label>
                                <Input
                                    type="text"
                                    placeholder="Tìm theo tên khách sạn, địa chỉ..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-white"
                                />
                            </div>

                            <div>
                                <CitySelector
                                    value={city}
                                    onChange={setCity}
                                    label="Thành phố"
                                    icon={<MapPin className="w-4 h-4 text-sky-600" />}
                                />
                            </div>

                            <div>
                                <DatePicker
                                    selected={checkIn}
                                    onChange={handleCheckInChange}
                                    minDate={new Date()}
                                    placeholder="Chọn ngày nhận phòng"
                                    label="Nhận phòng"
                                    icon={<Calendar className="w-4 h-4 text-sky-600" />}
                                />
                            </div>

                            <div>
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

                        <div className="flex items-center justify-between">
                            <Button
                                variant="outline"
                                onClick={() => setShowFilters(!showFilters)}
                                className="flex items-center gap-2 border-sky-400 text-sky-600 hover:bg-sky-50"
                            >
                                <SlidersHorizontal className="w-4 h-4" />
                                Bộ lọc nâng cao
                                {activeFiltersCount > 0 && (
                                    <span className="ml-2 bg-sky-600 text-white text-xs px-2 py-0.5 rounded-full">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </Button>

                            {activeFiltersCount > 0 && (
                                <Button
                                    variant="ghost"
                                    onClick={clearAllFilters}
                                    className="flex items-center gap-2 text-gray-600 hover:text-red-500"
                                >
                                    <X className="w-4 h-4" />
                                    Xóa bộ lọc
                                </Button>
                            )}
                        </div>

                        {showFilters && (
                            <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <HotelSelector
                                        value={selectedHotel}
                                        onChange={setSelectedHotel}
                                        hotels={allHotels.map((h) => ({
                                            id: h.id,
                                            name: h.name,
                                            imageUrls: h.imageUrls,
                                            address: h.address,
                                            rating: h.rating,
                                            rooms: [],
                                        }))}
                                        label="Khách sạn cụ thể"
                                        icon={<Filter className="w-4 h-4 text-sky-600" />}
                                        disabled={!allHotels.length}
                                    />
                                </div>

                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                        <Star className="w-4 h-4 text-sky-600" />
                                        Đánh giá tối thiểu
                                    </Label>
                                    <Select
                                        value={minRating.toString()}
                                        onValueChange={(value) => setMinRating(Number(value))}
                                    >
                                        <SelectTrigger className="bg-white">
                                            <SelectValue placeholder="Chọn đánh giá" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0">Tất cả</SelectItem>
                                            <SelectItem value="3">3+ sao</SelectItem>
                                            <SelectItem value="4">4+ sao</SelectItem>
                                            <SelectItem value="4.5">4.5+ sao</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2">
                                        Sắp xếp theo
                                    </Label>
                                    <Select value={sortBy} onValueChange={setSortBy}>
                                        <SelectTrigger className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="name">Tên A-Z</SelectItem>
                                            <SelectItem value="popular">Phổ biến nhất</SelectItem>
                                            <SelectItem value="rating">Đánh giá cao nhất</SelectItem>
                                            <SelectItem value="reviews">
                                                Nhiều đánh giá nhất
                                            </SelectItem>
                                            <SelectItem value="price-low">Giá thấp nhất</SelectItem>
                                            <SelectItem value="price-high">Giá cao nhất</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        )}

                        {searching && (
                            <div className="mt-4 text-center">
                                <div className="inline-flex items-center gap-2 text-sky-600">
                                    <Loader2 className="animate-spin h-4 w-4" />
                                    <span className="text-sm font-medium">Đang tìm phòng trống...</span>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Hotel List */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {loading ? (
                    <LoadingSkeleton />
                ) : filteredHotels.length > 0 ? (
                    <>
                        <div className="mb-8 text-center">
                            <h2 className="text-6xl font-medium text-[#977B0A] mb-2">
                                {checkIn && checkOut ? "Khách sạn hiện còn phòng" : "Tất cả khách sạn"}
                            </h2>
                            <p className="text-gray-600 text-right">
                                Tìm thấy {filteredHotels.length} khách sạn
                                {checkIn && checkOut && (
                                    <span className="ml-2 text-sky-600 font-medium">
                                        từ {format(checkIn, "dd/MM/yyyy", { locale: vi })} đến{" "}
                                        {format(checkOut, "dd/MM/yyyy", { locale: vi })}
                                        {numberOfNights > 0 && ` (${numberOfNights} đêm)`}
                                    </span>
                                )}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                            {displayedHotels.map((hotel) => (
                                <HotelItem key={hotel.id} hotel={hotel} />
                            ))}
                        </div>

                        {filteredHotels.length > hotelsToShow && (
                            <div className="text-center mt-12">
                                <Button
                                    onClick={handleLoadMore}
                                    variant="outline"
                                    className="px-8 py-6 text-lg font-medium border-sky-400 text-sky-600 hover:bg-sky-50 transition-all duration-300"
                                >
                                    <ChevronDown className="w-5 h-5 mr-2" />
                                    Xem thêm {Math.min(HOTELS_PER_PAGE, filteredHotels.length - hotelsToShow)}{" "}
                                    khách sạn khác ({filteredHotels.length - hotelsToShow} còn lại)
                                </Button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-16">
                        <div className="max-w-md mx-auto">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                                <Search className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">
                                Không tìm thấy khách sạn phù hợp
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Không có khách sạn nào khớp với tiêu chí tìm kiếm của bạn.
                            </p>
                            <Button onClick={clearAllFilters} variant="outline" className="border-sky-400 text-sky-600 hover:bg-sky-50">
                                Xóa tất cả bộ lọc
                            </Button>
                        </div>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    )
}

// --- Component chính với Suspense ---
export default function AllHotelsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
            </div>
        }>
            <AllHotelsContent />
        </Suspense>
    )
}