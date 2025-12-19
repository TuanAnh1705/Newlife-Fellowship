'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useEffect, useState } from 'react'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { Building2, CheckCircle2, DollarSign, Plus } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import ImageUpload from '@/components/fileUpload'
import { Badge } from '@/components/ui/badge'
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface RoomAmenities {
  id: number,
  amenityName: string,
  description: string,
  icon: string
}

interface Props {
  amenities: RoomAmenities[]
  hotelId: number
}

interface FormData {
  hotelId: number
  roomType: string
  price: number
  imageUrls: string[]
}

export default function RoomFormDialog({ hotelId, amenities }: Props) {
  const [open, setOpen] = useState(false)
  const [countRoomType, setCountRoomType] = useState(0)
  const [loading, setLoading] = useState(false)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [formData, setFormData] = useState<FormData>({
    hotelId,
    roomType: '',
    price: 0,
    imageUrls: [],
  })

  const handleChange = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleInputChange = (field: keyof Omit<FormData, 'imageUrl'>, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getApiRoom = async () => {
    const res = await api.get(`/api/rooms?roomtype=${formData.roomType}`)
    const data = await res.data
    setCountRoomType(data.countRooms)
  }

  useEffect(() => {
    if (formData.roomType) {
      getApiRoom()
    }
  }, [formData.roomType])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (countRoomType > 10) {
      toast.error('Tối đa chỉ được 10 phòng cùng loại')
      setLoading(false)
      return
    }

    try {
      const res = await api.post(`/api/rooms`, formData)
      const room = res.data

      await Promise.all(
        selectedIds.map((amenityId) =>
          api.patch(`/api/room-amenities/${amenityId}`, {
            roomId: room.id,
            action: "link",
          })
        )
      )

      if (res.data) {
        toast.success('Tạo phòng thành công')
        setOpen(false)
        setFormData({
          hotelId,
          roomType: '',
          price: 0,
          imageUrls: [],
        })
        setSelectedIds([])
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || "Tạo phòng thất bại. Vui lòng thử lại."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="default" className="space-x-1" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Phòng</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[90vw] !max-w-none h-[95vh] overflow-y-auto rounded-2xl p-0 shadow-2xl bg-gradient-to-br from-white to-slate-50">
        <DialogHeader className="px-6 pt-6 pb-1 bg-gradient-to-r from-primary/5 to-primary/10 rounded-t-2xl">
          <DialogTitle className="text-2xl font-semibold text-primary">Thêm phòng mới</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 overflow-hidden">
            {/* Left column */}
            <div className="space-y-6 overflow-y-auto pr-2">
              <Card className="shadow-none border-0 bg-transparent">
                <CardHeader className="px-0">
                  <CardTitle className="text-lg font-medium text-slate-800 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    Thông tin phòng
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Nhập thông tin cơ bản của phòng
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
                        onChange={(e) => handleInputChange('roomType', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="price" className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        Giá mỗi đêm *
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        min="1"
                        max="9999999"
                        value={formData.price}
                        onChange={(e) => handleInputChange('price', Number(e.target.value))}
                        placeholder="100"
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <ImageUpload
                      value={formData.imageUrls}
                      onChange={(urls) =>
                        setFormData((prev) => ({
                          ...prev,
                          imageUrls: Array.isArray(urls)
                            ? urls
                            : [...prev.imageUrls, urls],
                        }))
                      }
                      onRemove={(url) =>
                        setFormData((prev) => ({
                          ...prev,
                          imageUrls: prev.imageUrls.filter((item) => item !== url),
                        }))
                      }
                      multiple
                      label="Ảnh phòng"
                    />


                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right column - amenities */}
            <div className="space-y-4 overflow-y-auto pr-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <h4 className="text-base font-semibold text-slate-800">Tiện Ích Phòng</h4>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {selectedIds.length} đã chọn
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {amenities.map((amenity) => {
                  const IconComponent = (LucideIcons[amenity.icon as keyof typeof LucideIcons] || LucideIcons.HelpCircle) as LucideIcon

                  return (
                    <div
                      key={amenity.id}
                      className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${selectedIds.includes(amenity.id)
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      onClick={() => handleChange(amenity.id)}
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center ${selectedIds.includes(amenity.id) ? "border-primary bg-primary" : "border-slate-300"
                            }`}
                        >
                          {selectedIds.includes(amenity.id) && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </div>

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
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Đang tạo...' : 'Tạo phòng'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
