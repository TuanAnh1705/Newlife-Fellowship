"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, DollarSign, MapPin, Wifi } from "lucide-react"
import Image from "next/image"

interface RoomAmenities {
    id: number,
    amenityName: string,
    description: string,
    icon: string,
}

interface Room {
    id: number
    roomType: string
    price: number
    availability: boolean
    imageUrls: string[]
    hotel: {
        id: number
        name: string
        address: string
    }
}

interface Props {
    room: Room
    open: boolean
    onOpenChange: (open: boolean) => void
    amenities: RoomAmenities[]
}

export default function ViewRoomDialog({ room, open, onOpenChange, amenities }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[90vw] !max-w-5xl h-[90vh] overflow-y-auto rounded-2xl p-0 shadow-2xl bg-gradient-to-br from-white to-slate-50">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-semibold">Chi tiết phòng - {room.roomType}</DialogTitle>
                </DialogHeader>

                <div className="px-8 pb-10 space-y-8">
                    {/* Room Images */}
                    <div className="relative w-full overflow-x-auto flex gap-4 p-2 rounded-lg bg-slate-100">
                        {room.imageUrls && room.imageUrls.length > 0 ? (
                            room.imageUrls.map((url, idx) => (
                                <div
                                    key={idx}
                                    className="relative min-w-[300px] h-64 rounded-xl overflow-hidden shadow-lg"
                                >
                                    <Image
                                        src={url || "/placeholder.svg"}
                                        alt={`${room.roomType} - ${idx + 1}`}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            ))
                        ) : (
                            <div className="w-full h-64 flex items-center justify-center">
                                <Building2 className="h-16 w-16 text-muted-foreground" />
                            </div>
                        )}

                        {/* Availability Badge */}
                        <div className="absolute top-4 right-4">
                            <Badge variant={room.availability ? "default" : "secondary"} className="text-sm">
                                {room.availability ? "Có sẵn" : "Không có sẵn"}
                            </Badge>
                        </div>
                    </div>



                    {/* Room Info */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building2 className="h-5 w-5" />
                                    Thông tin phòng
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Loại phòng</p>
                                    <p className="text-lg font-semibold">{room.roomType}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Giá mỗi đêm</p>
                                    <p className="text-2xl font-bold text-primary flex items-center gap-1">
                                        <DollarSign className="h-5 w-5" />
                                        {room.price}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Trạng thái</p>
                                    <Badge variant={room.availability ? "default" : "secondary"}>
                                        {room.availability ? "Có sẵn" : "Không có sẵn"}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5" />
                                    Thông tin khách sạn
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Tên khách sạn</p>
                                    <p className="text-lg font-semibold">{room.hotel.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Địa điểm</p>
                                    <p className="text-base">{room.hotel.address}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Amenities */}
                    {Array.isArray(amenities) && amenities.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Wifi className="h-5 w-5" />
                                    Tiện nghi phòng
                                </CardTitle>
                                <CardDescription>Các tiện nghi có sẵn trong phòng này</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {amenities.map((amenity) => (
                                        <Badge key={amenity.id} variant="outline">
                                            {amenity.amenityName}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
