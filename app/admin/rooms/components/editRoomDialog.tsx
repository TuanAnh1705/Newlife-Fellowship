/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import type React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import api from "@/lib/api"
import toast from "react-hot-toast"
import { Building2, CheckCircle2, DollarSign } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import ImageUpload from "@/components/fileUpload"
import { Badge } from "@/components/ui/badge"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface RoomResponse {
  id: number
  roomType: string
  price: number
  availability: boolean
  imageUrls: string[]   // sửa từ string → string[]
  amenities: Array<{
    amenity: {
      id: number
      amenityName: string
    }
  }>
}

interface RoomAmenities {
  id: number
  amenityName: string
  description: string
  icon: string
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRoomUpdated: () => void
  amenities: RoomAmenities[]
  roomId: number
}

interface FormData {
  roomType: string
  price: number
  availability: boolean
  imageUrls: string[]   // sửa ở đây
}

export default function EditRoomDialog({ open, onOpenChange, onRoomUpdated, amenities, roomId }: Props) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<FormData>({
    roomType: "",
    price: 0,
    availability: false,
    imageUrls: [],   // mặc định []
  })

  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [originalSelectedIds, setOriginalSelectedIds] = useState<number[]>([])

  const handleChange = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  useEffect(() => {
    if (!open) return

    const fetchRoom = async () => {
      try {
        const res = await api.get(`/api/rooms/${roomId}`)
        const room: RoomResponse = res.data

        setFormData({
          roomType: room.roomType,
          price: room.price,
          availability: room.availability,
          imageUrls: room.imageUrls || [],   // load array
        })

        const amenityIds = room.amenities?.map(item => item.amenity.id) || []
        setSelectedIds(amenityIds)
        setOriginalSelectedIds(amenityIds)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        toast.error("Không thể tải thông tin phòng")
      }
    }

    fetchRoom()
  }, [open, roomId])

  const handleInputChange = (field: keyof FormData, value: string | number | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await api.put(`/api/rooms/${roomId}`, formData)
      const newlyAdded = selectedIds.filter(id => !originalSelectedIds.includes(id))
      const removed = originalSelectedIds.filter(id => !selectedIds.includes(id))

      await Promise.all([
        ...newlyAdded.map((amenityId) =>
          api.patch(`/api/room-amenities/${amenityId}`, {
            roomId,
            action: 'link'
          })
        ),
        ...removed.map((amenityId) =>
          api.patch(`/api/room-amenities/${amenityId}`, {
            roomId,
            action: 'unlink'
          })
        )
      ])

      if (res.data) {
        toast.success("Cập nhật phòng thành công")
        onRoomUpdated()
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Lỗi không xác định"
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[90vw] !max-w-none h-[95vh] overflow-y-auto rounded-2xl p-0 shadow-2xl bg-gradient-to-br from-white to-slate-50">
        <DialogHeader className="px-6 pt-6 pb-1 bg-gradient-to-r from-primary/5 to-primary/10 rounded-t-2xl">
          <DialogTitle className="text-2xl font-semibold text-primary">
            Chỉnh sửa phòng - {formData.roomType}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
            {/* Cột trái: thông tin + ảnh */}
            <div className="space-y-6 overflow-y-auto pr-2">
              <Card className="shadow-none border-0 bg-transparent">
                <CardHeader className="px-0">
                  <CardTitle className="text-lg font-medium text-slate-800 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    Thông tin phòng
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Cập nhật thông tin của phòng
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 px-0">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="roomType">Loại phòng *</Label>
                      <Input
                        id="roomType"
                        placeholder="Deluxe, Standard..."
                        value={formData.roomType}
                        onChange={(e) => handleInputChange("roomType", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="price" className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        Giá 1 đêm *
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        min="1"
                        max="9999999"
                        value={formData.price}
                        onChange={(e) => handleInputChange("price", Number(e.target.value))}
                        placeholder="100"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="availability"
                      checked={formData.availability}
                      onCheckedChange={(checked) => handleInputChange("availability", checked)}
                    />
                    <Label htmlFor="availability">Phòng có sẵn</Label>
                  </div>

                  <div className="pt-4">
                    <ImageUpload
                      value={formData.imageUrls}
                      onChange={(urls) => handleInputChange("imageUrls", urls)}
                      onRemove={(url) =>
                        handleInputChange(
                          "imageUrls",
                          formData.imageUrls.filter((item) => item !== url)
                        )
                      }
                      multiple
                      label="Ảnh phòng"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cột phải: tiện ích */}
            <div className="space-y-4 overflow-y-auto pr-2">
              <Label className="text-base font-semibold text-slate-800 flex items-center space-x-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span>Tiện Ích Phòng</span>
              </Label>
              <p className="text-sm text-slate-600">Chọn các tiện ích có sẵn tại Phòng</p>
              <Badge variant="secondary" className="text-xs px-2 py-1">
                {selectedIds.length} tiện ích đã chọn
              </Badge>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {amenities.map((amenity) => {
                  const IconComponent = (LucideIcons[amenity.icon as keyof typeof LucideIcons] ??
                    LucideIcons.HelpCircle) as LucideIcon

                  return (
                    <div
                      key={amenity.id}
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md group ${
                        selectedIds.includes(amenity.id)
                          ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                      onClick={() => handleChange(amenity.id)}
                    >
                      <div className="flex items-start space-x-3">
                        {/* Checkbox giả */}
                        <div
                          className={`mt-0.5 h-5 w-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
                            selectedIds.includes(amenity.id)
                              ? "border-primary bg-primary shadow-sm"
                              : "border-slate-300 group-hover:border-slate-400"
                          }`}
                        >
                          {selectedIds.includes(amenity.id) && (
                            <svg
                              className="h-3 w-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </div>

                        {/* Nội dung */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-slate-900 truncate flex items-center gap-2">
                            <IconComponent className="w-4 h-4 text-primary shrink-0" />
                            <span>{amenity.amenityName}</span>
                          </h4>
                          {amenity.description && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              {amenity.description}
                            </p>
                          )}
                        </div>

                        {selectedIds.includes(amenity.id) && (
                          <div className="absolute top-2 right-2">
                            <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Đang cập nhật..." : "Cập nhật phòng"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
