/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect, useCallback, useRef, useMemo } from "react"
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
    SlidersHorizontal,
    X,
    Bed,
    DollarSign,
    Percent,
    Building2,
    ChevronDown,
    HelpCircle,
    Utensils,
    Wifi,
    ParkingCircle,
    Snowflake,
    Waves,
    Loader2,
} from "lucide-react"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { format, addDays, isAfter, isBefore, startOfDay } from "date-fns"
import { vi } from "date-fns/locale"
import DatePicker from "@/components/date-picker"
import CitySelector from "@/components/city-selector"
import Navbar from "@/components/navBar"
import Footer from "@/components/footer"

// --- Constants & Types ---
const ROOMS_PER_PAGE = 8 

interface Promotion {
    id: number
    description?: string
    discount?: number
    startDate?: string
    endDate?: string
}

interface Amenity {
    amenity: {
        id: number
        amenityName: string
        icon?: string
    }
}

interface Hotel {
    id: number
    name: string
    city?: string
    address?: string
    rating?: number
    imageUrls?: string[]
}

interface Room {
    id: string
    roomType?: string
    price: number
    originalPrice?: number
    discountedPrice?: number | null
    availability?: boolean
    imageUrls?: string[]
    hotel?: Hotel
    amenities?: Amenity[]
    promotionsApplied?: Array<{
        promotion: Promotion
    }>
    isAvailable?: boolean
}

const ROOM_TYPES = [
    "Tất cả",
    "Standard",
    "Deluxe",
    "Suite",
    "Presidential",
    "Family",
    "Single",
    "Double",
    "Twin",
]

// Hàm giả định để lấy IconComponent (Tái sử dụng logic từ AllHotelsPage)
const getAmenityIcon = (iconName: string) => {
    const normalizeName = (icon: string) =>
        icon.charAt(0).toUpperCase() + icon.slice(1)
    const iconKey = normalizeName(iconName)
    
    // Tùy chỉnh ánh xạ các tên icon phổ biến sang Lucide Icons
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

// Hàm định dạng tiền tệ (Tái sử dụng logic từ AllHotelsPage)
const formatCurrency = (amount: number | undefined) => {
    if (amount === undefined) return "Liên hệ"
    return `${amount.toLocaleString("vi-VN")}₫`
}


export default function AllRoomsPage() {
    const router = useRouter()

    const [city, setCity] = useState("")
    const [selectedRoomType, setSelectedRoomType] = useState("Tất cả")
    const [checkIn, setCheckIn] = useState<Date | null>(null)
    const [checkOut, setCheckOut] = useState<Date | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [minPrice, setMinPrice] = useState<number>(0)
    const [maxPrice, setMaxPrice] = useState<number>(10000000)
    const [sortBy, setSortBy] = useState<string>("name")
    const [showPromotionOnly, setShowPromotionOnly] = useState(false)

    const [allRooms, setAllRooms] = useState<Room[]>([])
    const [roomsWithAvailability, setRoomsWithAvailability] = useState<Room[]>([])
    const [filteredRooms, setFilteredRooms] = useState<Room[]>([])

    const [loading, setLoading] = useState(false)
    const [searching, setSearching] = useState(false)
    const [showFilters, setShowFilters] = useState(false)
    const [roomsToShow, setRoomsToShow] = useState(ROOMS_PER_PAGE) 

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

    // --- Initial Date Setting ---
    useEffect(() => {
        if (!checkIn) {
            setCheckIn(new Date())
        }
        if (!checkOut) {
            setCheckOut(addDays(new Date(), 1))
        }
    }, [checkIn, checkOut])

    // --- Data Fetching (Initial Load) ---
    useEffect(() => {
        if (initialLoadDoneRef.current) return

        setLoading(true)

        api
            .get("/api/rooms")
            .then((res) => {
                const rooms: Room[] = (res.data?.rooms ?? []).map((r: any) => {
                    const room = {
                        id: String(r.id),
                        roomType: r.roomType ?? undefined,
                        price: Number(r.price || r.originalPrice || 0),
                        originalPrice: r.originalPrice ? Number(r.originalPrice) : undefined,
                        discountedPrice: r.discountedPrice ? Number(r.discountedPrice) : null,
                        availability: r.availability ?? true,
                        imageUrls: Array.isArray(r.imageUrls) ? r.imageUrls : [],
                        hotel: r.hotel
                            ? {
                                id: Number(r.hotel.id),
                                name: String(r.hotel.name ?? ""),
                                city: r.hotel.city ?? undefined,
                                address: r.hotel.address ?? undefined,
                                rating: typeof r.hotel.rating === 'number' ? r.hotel.rating : undefined,
                                imageUrls: Array.isArray(r.hotel.imageUrls)
                                    ? r.hotel.imageUrls
                                    : [],
                            }
                            : undefined,
                        amenities: Array.isArray(r.amenities) ? r.amenities : [],
                        promotionsApplied: Array.isArray(r.promotionsApplied) ? r.promotionsApplied : [],
                        isAvailable: r.availability ?? true, 
                    }
                    return room
                })

                setAllRooms(rooms)
                setRoomsWithAvailability(rooms)
                initialLoadDoneRef.current = true
            })
            .catch((error) => {
                console.error("Error fetching rooms:", error)
                setAllRooms([])
                setRoomsWithAvailability([])
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    // --- Availability Search ---
    const searchAvailableRooms = useCallback(async () => {
        if (!checkIn || !checkOut || allRooms.length === 0) {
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

            const roomsWithAvailability = await Promise.all(
                allRooms.map(async (room) => {
                    if (abortController.signal.aborted) {
                        throw new Error("Search cancelled")
                    }

                    try {
                        const availRes = await api.get(
                            `/api/rooms/${room.id}/available?checkIn=${checkInStr}&checkOut=${checkOutStr}`
                        )
                        return {
                            ...room,
                            isAvailable: availRes.data.available ?? false,
                        }
                    } catch (error) {
                        return {
                            ...room,
                            isAvailable: false,
                        }
                    }
                })
            )

            if (abortController.signal.aborted) {
                return
            }

            setRoomsWithAvailability(roomsWithAvailability)
        } catch (error: any) {
            if (error?.message === "Search cancelled") {
                return
            }
            console.error("Error searching rooms:", error)
        } finally {
            setSearching(false)
        }
    }, [checkIn, checkOut, allRooms])

    // Effect to trigger availability search
    useEffect(() => {
        if (!checkIn || !checkOut) {
            setRoomsWithAvailability(allRooms)
            return
        }

        if (allRooms.length === 0) {
            return
        }

        setRoomsToShow(ROOMS_PER_PAGE) 
        searchAvailableRooms()

        return () => {
            if (searchAbortControllerRef.current) {
                searchAbortControllerRef.current.abort()
                searchAbortControllerRef.current = null
            }
        }
    }, [checkIn, checkOut, allRooms.length]) 


    // --- Filtering and Sorting Logic ---
    useEffect(() => {
        const sourceRooms = checkIn && checkOut ? roomsWithAvailability : allRooms
        let filtered = [...sourceRooms]

        // 1. City Filter 
        if (city) {
            filtered = filtered.filter(
                (r) =>
                    r.hotel?.city?.toLowerCase().includes(city.toLowerCase()) ||
                    r.hotel?.city === city
            )
        }

        // 2. Room Type Filter 
        if (selectedRoomType && selectedRoomType !== "Tất cả") {
            filtered = filtered.filter(
                (r) => r.roomType?.toLowerCase() === selectedRoomType.toLowerCase()
            )
        }

        // 3. Search Query Filter 
        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            filtered = filtered.filter(
                (r) =>
                    r.roomType?.toLowerCase().includes(query) ||
                    r.hotel?.name?.toLowerCase().includes(query) ||
                    r.hotel?.address?.toLowerCase().includes(query) ||
                    r.hotel?.city?.toLowerCase().includes(query)
            )
        }

        // 4. Price Range Filter 
        filtered = filtered.filter((r) => {
            const price = r.discountedPrice ?? r.price
            return price >= minPrice && price <= maxPrice
        })

        // 5. Promotion Only Filter 
        if (showPromotionOnly) {
            filtered = filtered.filter(
                (r) => r.promotionsApplied && r.promotionsApplied.length > 0
            )
        }

        // 6. Availability Filter 
        if (checkIn && checkOut) {
            filtered = filtered.filter((r) => r.isAvailable === true)
        }

        // 7. Sorting
        filtered.sort((a, b) => {
            const priceA = a.discountedPrice ?? a.price
            const priceB = b.discountedPrice ?? b.price

            switch (sortBy) {
                case "price-low":
                    return priceA - priceB
                case "price-high":
                    return priceB - priceA
                case "discount":
                    const discountA = a.promotionsApplied?.[0]?.promotion?.discount ?? 0
                    const discountB = b.promotionsApplied?.[0]?.promotion?.discount ?? 0
                    return discountB - discountA
                case "hotel-rating":
                    return (b.hotel?.rating ?? 0) - (a.hotel?.rating ?? 0)
                case "name":
                default:
                    return (a.hotel?.name ?? "").localeCompare(
                        b.hotel?.name ?? "",
                        "vi"
                    )
            }
        })

        setFilteredRooms(filtered)
    }, [
        allRooms,
        roomsWithAvailability,
        city,
        selectedRoomType,
        searchQuery,
        minPrice,
        maxPrice,
        sortBy,
        showPromotionOnly,
        checkIn,
        checkOut,
    ])

    // --- Utility Functions ---

    const numberOfNights = useMemo(
        () =>
            checkIn && checkOut
                ? Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
                : 0,
        [checkIn, checkOut]
    )

    const clearAllFilters = () => {
        setCity("")
        setSelectedRoomType("Tất cả")
        setSearchQuery("")
        setMinPrice(0)
        setMaxPrice(10000000)
        setSortBy("name")
        setShowPromotionOnly(false)
        setRoomsToShow(ROOMS_PER_PAGE) 
    }

    const activeFiltersCount = useMemo(
        () =>
            [
                city,
                selectedRoomType !== "Tất cả",
                searchQuery,
                minPrice > 0 || maxPrice < 10000000,
                showPromotionOnly,
            ].filter(Boolean).length,
        [city, selectedRoomType, searchQuery, minPrice, maxPrice, showPromotionOnly]
    )

    // --- Pagination Logic ---
    const displayedRooms = useMemo(
        () => filteredRooms.slice(0, roomsToShow),
        [filteredRooms, roomsToShow]
    )

    const handleLoadMore = () => {
        setRoomsToShow((prev) => prev + ROOMS_PER_PAGE)
    }

    // --- Renderers ---
    const renderStars = (rating: number | undefined) => {
        const value = rating ?? 0;
        return (
            <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                    <Star
                        key={i}
                        className={`w-3 h-3 ${i < Math.floor(value)
                            ? "text-yellow-500 fill-yellow-500"
                            : "text-gray-300"
                            }`}
                    />
                ))}
                {value > 0 && (
                    <span className="ml-1 text-xs font-medium text-gray-600">
                        {value.toFixed(1)}
                    </span>
                )}
            </div>
        )
    }
    
    // Tái cấu trúc LoadingSkeleton (Tương tự AllHotelsPage)
    const LoadingSkeleton = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden shadow-lg border-gray-100 h-full">
                    <CardContent className="p-0 flex flex-col md:flex-row h-full">
                        <div className="md:w-5/12 lg:w-4/12 h-48 md:h-auto shimmer rounded-t-lg md:rounded-l-lg md:rounded-t-none flex-shrink-0"></div>
                        <div className="p-4 md:p-6 flex-grow flex flex-col justify-between">
                            <div className="space-y-3">
                                <div className="h-6 shimmer rounded w-3/4"></div>
                                <div className="h-4 shimmer rounded w-1/2"></div>
                                <div className="h-4 shimmer rounded w-5/6"></div>
                            </div>
                            <div className="mt-4 space-y-2 flex-shrink-0 pt-4 border-t">
                                <div className="h-4 shimmer rounded w-1/3"></div>
                                <div className="h-10 shimmer rounded"></div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )

    // Component RoomItem đã được chỉnh sửa để có bố cục ngang
    const RoomItem = ({ room }: { room: Room }) => {
        const hasPromotion = !!(room.promotionsApplied && room.promotionsApplied.length > 0)
        const discount = hasPromotion
            ? (room.promotionsApplied?.[0]?.promotion?.discount ?? 0)
            : 0
        const finalPrice = room.discountedPrice ?? room.price
        const showAvailability = !!(checkIn && checkOut)
        const isAvailable = room.isAvailable ?? true 
        const hotelName = room.hotel?.name ?? "Khách sạn"
        const hotelRating = room.hotel?.rating


        return (
            <Card
                className={`overflow-hidden p-0 border shadow-lg transition-all duration-300 h-full ${
                    showAvailability && !isAvailable ? "opacity-60 grayscale" : "hover:shadow-xl"
                } bg-white`}
            >
                <CardContent className="p-0 flex flex-col md:flex-row h-full">
                    
                    {/* Phần Hình ảnh & Tags (Left) */}
                    <div className="relative md:w-5/12 lg:w-4/12 flex-shrink-0">
                        <Image
                            src={
                                room.imageUrls?.[0] ||
                                room.hotel?.imageUrls?.[0] ||
                                "/placeholder.svg?height=300&width=300&query=luxury hotel room view"
                            }
                            alt={room.roomType || "Room"}
                            width={300}
                            height={300}
                            className="w-full h-48 md:h-full object-cover rounded-t-lg md:rounded-t-none md:rounded-l-lg"
                        />
                        <div className="absolute inset-0 bg-black/20"></div>

                        {/* Promotion/Discount Tag (Top Right) */}
                        {hasPromotion && discount > 0 && (
                            <div className="absolute top-3 right-3">
                                <div className="bg-red-500/90 backdrop-blur-sm text-white rounded-full px-3 py-1 text-xs font-bold shadow-md">
                                    Giảm {discount}%
                                </div>
                            </div>
                        )}

                        {/* Availability Tag (Bottom Left - Tương tự như hotel rating) */}
                        {showAvailability && (
                            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg p-2 flex items-center shadow-md">
                                <Bed className={`w-4 h-4 mr-1 ${isAvailable ? 'text-green-600' : 'text-red-500'}`} />
                                <div className="flex flex-col text-sm leading-none">
                                    <span className={`font-bold ${isAvailable ? 'text-green-600' : 'text-red-500'}`}>
                                        {isAvailable ? "Còn phòng" : "Hết phòng"}
                                    </span>
                                </div>
                            </div>
                        )}
                         {/* Hotel City Tag (Top Left - Tương tự như hotel city) */}
                        {room.hotel?.city && (
                            <div className="absolute top-3 left-3">
                                <div className="bg-sky-600/90 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold text-white shadow-md">
                                    {room.hotel.city}
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Phần Nội dung (Right) */}
                    {/* Thêm flex-col, justify-between để push nút xuống đáy */}
                    <div className="p-4 md:p-6 flex-grow md:w-7/12 lg:w-8/12 flex flex-col justify-between">
                        <div className="flex-grow">
                            <h3 className="font-serif text-2xl font-bold text-gray-800 mb-2 line-clamp-1">
                                {room.roomType || "Standard Room"}
                            </h3>
                            
                            {/* Hotel Info & Rating */}
                            {room.hotel && (
                                <div className="mb-4">
                                    <div 
                                        className="flex items-center gap-2 text-base text-sky-600 font-medium cursor-pointer hover:text-sky-700 transition-colors"
                                        onClick={() => router.push(`/viewHotel/${room.hotel?.id}`)}
                                    >
                                        <Building2 className="w-4 h-4 flex-shrink-0" />
                                        <span className="line-clamp-1">{hotelName}</span>
                                        <span className="text-gray-400">|</span>
                                        {renderStars(hotelRating)}
                                    </div>
                                    <div className="flex items-start gap-2 text-sm text-gray-600 mt-1">
                                        <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                        <span className="line-clamp-2">
                                            {room.hotel?.address ?? room.hotel?.city ?? "Địa chỉ không rõ"}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* --- PRICE BLOCK (ĐÃ CHUYỂN LÊN TRÊN) --- */}
                            <div className="mb-4">
                                <p className="text-sm text-gray-500">
                                    {hasPromotion && room.originalPrice && (
                                        <span className="line-through mr-2">
                                            {formatCurrency(room.originalPrice)}
                                        </span>
                                    )}
                                    Giá từ
                                </p>
                                <p className="text-3xl font-bold">
                                    <span className={hasPromotion ? "text-red-600" : "text-sky-600"}>
                                        {formatCurrency(finalPrice)}
                                    </span>
                                    <span className="text-base font-normal text-gray-500">
                                        /đêm
                                    </span>
                                </p>
                            </div>
                            {/* --- END PRICE BLOCK --- */}


                            {/* Amenities (Tiện nghi) */}
                            {room.amenities && room.amenities.length > 0 && (
                                <div className="mb-4">
                                    <p className="text-sm font-medium text-gray-700 mb-2">
                                        Tiện nghi nổi bật:
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {room.amenities.slice(0, 4).map((amenity, idx) => {
                                            const IconComponent = getAmenityIcon(
                                                amenity.amenity.icon || ""
                                            )
                                            return (
                                                <div
                                                    key={idx}
                                                    className="px-3 py-1 text-xs rounded-full bg-sky-50 text-sky-600 border border-sky-200 flex items-center gap-1.5"
                                                    title={amenity.amenity.amenityName}
                                                >
                                                    <IconComponent className="w-3 h-3 flex-shrink-0" />
                                                    <span>{amenity.amenity.amenityName}</span>
                                                </div>
                                            )
                                        })}
                                        {room.amenities.length > 4 && (
                                            <span className="text-xs text-gray-500">
                                                +{room.amenities.length - 4} tiện nghi khác
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Action Section (Chỉ còn nút, căn phải) */}
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end items-center flex-shrink-0">
                            <Button
                                className={`font-serif font-semibold py-3 rounded-lg transition-all duration-200 px-8 ${showAvailability && !isAvailable
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-sky-600 hover:bg-sky-700 text-white shadow-md hover:shadow-lg"
                                    }`}
                                disabled={!!(showAvailability && !isAvailable)}
                                onClick={() =>
                                    router.push(
                                        `/viewRoom/${room.id}`
                                    )
                                }
                            >
                                {showAvailability && !isAvailable
                                    ? "Không còn phòng"
                                    : "Đặt phòng ngay"}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-sky-50">
            <Navbar />

            {/* Banner/Header */}
            <div className="relative overflow-hidden h-[500px]">

                <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                >
                    <source src="/Intro.mp4" type="video/mp4" />
                </video>

                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-center text-white">
                    <div className="text-center pt-20">
                        <h1 className="text-4xl md:text-7xl font-medium italic mb-4 drop-shadow-lg">
                            Khám phá tất cả phòng
                        </h1>
                        <p className="text-2xl text-white/90 max-w-4xl italic mx-auto drop-shadow-md">
                            Tìm kiếm phòng hoàn hảo cho kỳ nghỉ của bạn với giá tốt nhất
                        </p>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
                <Card className="shadow-2xl border-0 bg-white/60 backdrop-blur-sm">
                    <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                            <div className="lg:col-span-2">
                                <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                    <Search className="w-4 h-4 text-sky-600" />
                                    Tìm kiếm
                                </Label>
                                <Input
                                    type="text"
                                    placeholder="Tìm theo loại phòng, khách sạn..."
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
                            <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                        <Bed className="w-4 h-4 text-sky-600" />
                                        Loại phòng
                                    </Label>
                                    <Select
                                        value={selectedRoomType}
                                        onValueChange={setSelectedRoomType}
                                    >
                                        <SelectTrigger className="bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ROOM_TYPES.map((type) => (
                                                <SelectItem key={type} value={type}>
                                                    {type}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Price Range Inputs */}
                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-sky-600" />
                                        Giá tối thiểu
                                    </Label>
                                    <Input
                                        type="number"
                                        value={minPrice}
                                        onChange={(e) => setMinPrice(Number(e.target.value))}
                                        placeholder="Giá tối thiểu"
                                        className="bg-white"
                                    />
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-sky-600" />
                                        Giá tối đa
                                    </Label>
                                    <Input
                                        type="number"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                                        placeholder="Giá tối đa"
                                        className="bg-white"
                                    />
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
                                            <SelectItem value="name">Tên khách sạn (A-Z)</SelectItem>
                                            <SelectItem value="price-low">Giá thấp nhất</SelectItem>
                                            <SelectItem value="price-high">Giá cao nhất</SelectItem>
                                            <SelectItem value="discount">Giảm giá nhiều nhất</SelectItem>
                                            <SelectItem value="hotel-rating">Đánh giá khách sạn</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Promotion Filter Button */}
                                <div>
                                    <Label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                        <Percent className="w-4 h-4 text-sky-600" />
                                        Khuyến mãi
                                    </Label>
                                    <Button
                                        variant={showPromotionOnly ? "default" : "outline"}
                                        className={`w-full ${showPromotionOnly ? "bg-sky-600 text-white hover:bg-sky-700" : "border-sky-400 text-sky-600 hover:bg-sky-50"}`}
                                        onClick={() => setShowPromotionOnly(!showPromotionOnly)}
                                    >
                                        {showPromotionOnly ? "Chỉ xem khuyến mãi" : "Tất cả"}
                                    </Button>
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

            {/* Room List */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {loading ? (
                    <LoadingSkeleton />
                ) : filteredRooms.length > 0 ? (
                    <>
                        <div className="mb-8 text-center">
                            <h2 className="text-6xl font-medium text-[#977B0A] mb-2">
                                {checkIn && checkOut ? "Phòng hiện còn trống" : "Tất cả phòng"}
                            </h2>
                            <p className="text-gray-600 text-right">
                                Tìm thấy {filteredRooms.length} phòng
                                {checkIn && checkOut && (
                                    <span className="ml-2 text-sky-600 font-medium">
                                        từ {format(checkIn, "dd/MM/yyyy", { locale: vi })} đến{" "}
                                        {format(checkOut, "dd/MM/yyyy", { locale: vi })}
                                        {numberOfNights > 0 && ` (${numberOfNights} đêm)`}
                                    </span>
                                )}
                            </p>
                        </div>

                        {/* Room Grid (2 Columns, like AllHotelsPage) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                            {displayedRooms.map((room) => (
                                <RoomItem key={room.id} room={room} />
                            ))}
                        </div>

                        {/* Load More Button */}
                        {filteredRooms.length > roomsToShow && (
                            <div className="text-center mt-12">
                                <Button
                                    onClick={handleLoadMore}
                                    variant="outline"
                                    className="px-8 py-6 text-lg font-medium border-sky-400 text-sky-600 hover:bg-sky-50 transition-all duration-300"
                                >
                                    <ChevronDown className="w-5 h-5 mr-2" />
                                    Xem thêm {Math.min(ROOMS_PER_PAGE, filteredRooms.length - roomsToShow)}{" "}
                                    phòng khác ({filteredRooms.length - roomsToShow} còn lại)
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
                                Không tìm thấy phòng phù hợp
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Không có phòng nào khớp với tiêu chí tìm kiếm của bạn.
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