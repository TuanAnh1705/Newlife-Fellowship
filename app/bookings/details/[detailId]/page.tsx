/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, CreditCard, Banknote, Smartphone, MapPin, Users, Shield, CheckCircle, ArrowLeft } from "lucide-react"
import api from "@/lib/api"

interface UserInfo {
    id: number
    name: string
}

export default function DetailBookingPage() {
    const { detailId } = useParams<{ detailId: string }>()
    const searchParams = useSearchParams()
    const checkIn = searchParams.get("checkIn")
    const checkOut = searchParams.get("checkOut")
    const totalPriceFromParams = searchParams.get("totalPrice")
    const router = useRouter()

    const [detail, setDetail] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [processing, setProcessing] = useState(false)
    const [user, setUser] = useState<UserInfo | null>(null)

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return ""
        return new Date(dateStr).toLocaleDateString("vi-VN", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        })
    }

    const formatTime = (dateStr: string | null) => {
        if (!dateStr) return ""
        return new Date(dateStr).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const calculateNights = () => {
        if (!checkIn || !checkOut) return 0
        const start = new Date(checkIn)
        const end = new Date(checkOut)
        return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    }

    const calculateTotalPrice = () => {
        if (!detail) return 0

        if (totalPriceFromParams) {
            return Number.parseInt(totalPriceFromParams)
        }

        const roomPrice = detail.room.unitPrice * detail.quantity * calculateNights()
        const servicesPrice = detail.services.reduce((sum: number, s: any) => sum + s.price * s.quantity, 0)
        return roomPrice + servicesPrice
    }

    const calculateServicesTotal = () => {
        if (!detail) return 0
        return detail.services.reduce((sum: number, s: any) => sum + s.price * s.quantity, 0)
    }

    const calculateRoomTotal = () => {
        if (!detail) return 0
        return detail.room.unitPrice * detail.quantity * calculateNights()
    }

    useEffect(() => {
        const token = localStorage.getItem("accessToken")
        if (!token) return

        api
            .get<UserInfo>("/api/auth/me", {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => setUser(res.data))
            .catch(() => setUser(null))
    }, [])

    useEffect(() => {
        if (!detailId) return
        const fetchDetail = async () => {
            try {
                const res = await fetch(`/api/bookings/details/${detailId}`)
                if (!res.ok) throw new Error("Không tìm thấy chi tiết booking")
                const data = await res.json()
                setDetail(data)
            } catch (err: any) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }
        fetchDetail()
    }, [detailId])

    const handlePayment = async (method: string) => {
        if (!detail) return
        setProcessing(true)
        try {
            // Gọi API thanh toán của Stripe / server
            const res = await api.post("/api/bookings/confirm", {
                customerId: user?.id,
                bookingDetailIds: [detail.bookingDetailId],
                checkIn,
                checkOut,
                paymentAmount: calculateTotalPrice(),
                paymentMethod: method,
            })

            if (res.status !== 200) throw new Error("Thanh toán thất bại")

            const bookingId = res.data.bookingId

            // Điều hướng đến trang review
            router.push(`/bookings/review/${bookingId}?checkIn=${checkIn}&checkOut=${checkOut}`)
        } catch (err: any) {
            alert(err.message)
        } finally {
            setProcessing(false)
        }
    }


    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="text-muted-foreground">Đang tải thông tin đặt phòng...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6 text-center">
                        <div className="text-destructive text-4xl mb-4">⚠️</div>
                        <h2 className="text-xl font-semibold mb-2">Có lỗi xảy ra</h2>
                        <p className="text-destructive">{error}</p>
                        <Button onClick={() => window.location.reload()} className="mt-4" variant="outline">
                            Thử lại
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!detail) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6 text-center">
                        <div className="text-muted-foreground text-4xl mb-4">🔍</div>
                        <h2 className="text-xl font-semibold mb-2">Không tìm thấy</h2>
                        <p className="text-muted-foreground">Không tìm thấy thông tin đặt phòng</p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex items-center py-4">
                        <Button
                            onClick={() => router.back()}
                            variant="ghost"
                            size="sm"
                            className="flex items-center gap-2 text-white hover:text-foreground"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="text-sm">Quay lại</span>
                        </Button>

                    </div>
                    <h1 className="text-3xl font-bold">Xác nhận đặt phòng</h1>
                    <p className="text-primary-foreground/80 mt-2">Vui lòng kiểm tra thông tin và chọn phương thức thanh toán</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        {/* Booking ID Card */}
                        <Card className="border-l-4 border-l-primary">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-lg">Mã đặt phòng tạm thời</CardTitle>
                                    <Badge variant="secondary" className="text-sm">
                                        #{detail.bookingDetailId}
                                    </Badge>
                                </div>
                            </CardHeader>
                        </Card>

                        {/* Room Details Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-primary" />
                                    Thông tin phòng
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div>
                                            <h3 className="font-semibold text-lg text-primary">Khách Hàng : {user?.name}</h3>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg text-primary">{detail.room.roomType}</h3>
                                            <p className="text-muted-foreground">Giá: {detail.room.unitPrice.toLocaleString()} VND/đêm</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            <span>Số lượng phòng: {detail.quantity}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-primary" />
                                            <div>
                                                <p className="font-medium">Nhận phòng</p>
                                                <p className="text-sm text-muted-foreground">{formatDate(checkIn)}</p>
                                                <p className="text-xs text-muted-foreground">Từ {formatTime(checkIn) || "14:00"}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-primary" />
                                            <div>
                                                <p className="font-medium">Trả phòng</p>
                                                <p className="text-sm text-muted-foreground">{formatDate(checkOut)}</p>
                                                <p className="text-xs text-muted-foreground">Trước {formatTime(checkOut) || "12:00"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-muted/50 p-3 rounded-lg">
                                    <p className="text-sm text-center">
                                        <span className="font-medium">{calculateNights()} đêm</span>
                                        <span className="text-muted-foreground"> × </span>
                                        <span className="font-medium">{detail.quantity} phòng</span>
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Services Card */}
                        {detail.services.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-accent">Dịch vụ bổ sung</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {detail.services.map((service: any) => (
                                            <div key={service.id} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                                                <div>
                                                    <p className="font-medium">{service.name}</p>
                                                    <p className="text-sm text-muted-foreground">Số lượng: {service.quantity}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-semibold">{(service.price * service.quantity).toLocaleString()} VND</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {service.price.toLocaleString()} VND × {service.quantity}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <div className="space-y-6">
                        {/* Price Summary */}
                        <Card className="sticky top-4">
                            <CardHeader>
                                <CardTitle className="text-primary">Tóm tắt thanh toán</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span>Phòng ({calculateNights()} đêm)</span>
                                        <span>{calculateRoomTotal().toLocaleString()} VND</span>
                                    </div>
                                    {detail.services.length > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span>Dịch vụ</span>
                                            <span>{calculateServicesTotal().toLocaleString()} VND</span>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold">Tổng cộng</span>
                                    <span className="text-2xl font-bold text-primary">{calculateTotalPrice().toLocaleString()} VND</span>
                                </div>

                                <div className="space-y-3 pt-4">
                                    <h3 className="font-semibold">Chọn phương thức thanh toán</h3>

                                    <Button
                                        onClick={() => handlePayment("cash")}
                                        disabled={processing}
                                        className="w-full justify-start gap-3 h-12"
                                        variant="outline"
                                    >
                                        <Banknote className="h-5 w-5" />
                                        Thanh toán tiền mặt
                                    </Button>

                                    <Button
                                        onClick={() => router.push(`/bookings/payment/${detail.bookingDetailId}`)}
                                        disabled={processing}
                                        className="w-full justify-start gap-3 h-12"
                                        variant="outline"
                                    >
                                        <CreditCard className="h-5 w-5" />
                                        Thanh toán thẻ
                                    </Button>


                                    <Button
                                        onClick={() => handlePayment("vnpay")}
                                        disabled={processing}
                                        className="w-full justify-start gap-3 h-12"
                                    >
                                        <Smartphone className="h-5 w-5" />
                                        VNPay
                                    </Button>
                                </div>

                                {/* Security badges */}
                                <div className="pt-4 border-t">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Shield className="h-4 w-4" />
                                        <span>Thanh toán được bảo mật</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                        <CheckCircle className="h-4 w-4" />
                                        <span>Hủy miễn phí trong 24h</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
