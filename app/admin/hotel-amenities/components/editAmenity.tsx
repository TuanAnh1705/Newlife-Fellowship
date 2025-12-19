"use client"

import api from "@/lib/api"
import React, { useEffect, useState } from "react"
import toast from "react-hot-toast"
import * as LucideIcons from "lucide-react"
import { CheckCircle2, Edit, Loader2, Palette, Sparkles, type LucideIcon } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface EditAmenityDialogProps {
  amenity: {
    id: number
    amenityName: string
    description: string
    icon: string
  }
  onAmenityUpdated: () => void
}

interface FormData {
  amenityName: string,
  description: string,
  icon: string
}

const iconCategories = {
  "Công nghệ": ["Wifi", "Tv", "Phone", "Zap", "Radio", "Smartphone", "Laptop"],
  "Giải trí": ["Waves", "Dumbbell", "Music", "GameController2", "Camera", "Headphones"],
  "Ăn uống": ["Coffee", "Utensils", "Wine", "ChefHat", "IceCream", "Pizza"],
  "Tiện nghi": ["Bed", "Bath", "AirVent", "Thermometer", "Shirt", "Scissors"],
  "Dịch vụ": ["Car", "Shield", "Users", "Clock", "Bell", "Key", "Briefcase"],
  Khác: ["Star", "Heart", "Home", "Building", "Trees", "Sun", "Moon", "Gift", "MapPin"],
}

export function EditAmenityDialog({ amenity, onAmenityUpdated }: EditAmenityDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("Công nghệ")
  const [formData, setFormData] = useState<FormData>({
    amenityName: "",
    description: "",
    icon: ""
  })

  useEffect(() => {
    if (amenity) {
      setFormData({
        amenityName: amenity.amenityName,
        description: amenity.description || "",
        icon: amenity.icon,
      })

      // Find which category the current icon belongs to
      const categoryWithIcon = Object.entries(iconCategories).find(([, icons]) => icons.includes(amenity.icon))
      if (categoryWithIcon) {
        setSelectedCategory(categoryWithIcon[0])
      }
    }
  }, [amenity])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.amenityName.trim() || !formData.icon) {
      toast.error("Vui lòng nhập tên tiện ích và chọn icon")
      return
    }

    try {
      setLoading(true)

      const res = await api.put(`/api/hotel-amenities/${amenity.id}`,
        {
          amenityName: formData.amenityName.trim(),
          description: formData.description.trim(),
          icon: formData.icon
        })

      if (res.data.success) {
        toast.success("Cập nhật tiện ích thành công")
        setOpen(false)
        onAmenityUpdated()
      } else {
        toast.error("Có lỗi xảy ra khi cập nhật tiện ích")
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error updating amenity:", error)
      toast.error(error.response?.data?.error || "Không thể cập nhật tiện ích")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const getIconComponent = (iconName: string) => {
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons] as LucideIcon
    return IconComponent || LucideIcons.HelpCircle
  }


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-blue-600 hover:bg-blue-50">
          <Edit className="w-4 h-4 mr-1" />
          Sửa
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[80vw] !max-w-none h-[85vh] overflow-y-auto rounded-2xl p-0 shadow-2xl bg-gradient-to-br from-white to-slate-50">
        {/* Header Section */}
        <DialogHeader className="px-8 pt-8 pb-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-2xl">
          <div className="flex items-center space-x-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Edit className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-3xl font-bold text-slate-900">Chỉnh Sửa Tiện Ích</DialogTitle>
              <p className="text-slate-600 mt-1">Cập nhật thông tin tiện ích {amenity.amenityName}</p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-8 pb-6 pt-4 space-y-6 flex flex-col justify-between h-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-white/50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    <span>Thông Tin Tiện Ích</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="amenityName" className="text-sm font-medium text-slate-700">
                      Tên tiện ích *
                    </Label>
                    <Input
                      id="amenityName"
                      placeholder="VD: WiFi miễn phí, Hồ bơi ngoài trời..."
                      value={formData.amenityName}
                      onChange={(e) => handleInputChange("amenityName", e.target.value)}
                      required
                      className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-sm font-medium text-slate-700">
                      Mô tả chi tiết
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Mô tả chi tiết về tiện ích này..."
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      className="min-h-[100px] resize-none border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                    <p className="text-xs text-slate-500">Mô tả sẽ giúp khách hàng hiểu rõ hơn về tiện ích</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {/* Icon Selection Section */}
              <Card className="border-0 shadow-sm bg-white/50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Palette className="h-5 w-5 text-blue-600" />
                      <span>Chọn Icon</span>
                    </div>
                    {formData.icon && (
                      <Badge variant="secondary" className="text-xs flex items-center gap-1">
                        {(() => {
                          const IconComponent = getIconComponent(formData.icon)
                          return <IconComponent className="h-3 w-3" />
                        })()}
                        {formData.icon}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Category Selection */}
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(iconCategories).map((category) => (
                      <Button
                        key={category}
                        type="button"
                        variant={selectedCategory === category ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category)}
                        className="text-xs"
                      >
                        {category}
                      </Button>
                    ))}
                  </div>

                  {/* Icon Grid */}
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {iconCategories[selectedCategory as keyof typeof iconCategories].map((iconName) => {
                      const IconComponent = getIconComponent(iconName)
                      const isSelected = formData.icon === iconName

                      return (
                        <div
                          key={iconName}
                          className={`relative p-5 min-w-[90px] rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md flex flex-col items-center gap-3 ${isSelected
                            ? "border-blue-500 bg-blue-50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                          onClick={() => handleInputChange("icon", formData.icon === iconName ? "" : iconName)}
                        >
                          <IconComponent className={`h-5 w-5 ${isSelected ? "text-blue-600" : "text-slate-600"}`} />
                          <span
                            className={`text-xs font-medium truncate w-full text-center ${isSelected ? "text-blue-600" : "text-slate-500"
                              }`}
                          >
                            {iconName}
                          </span>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1">
                              <CheckCircle2 className="h-4 w-4 text-blue-600 bg-white rounded-full" />
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

            </div>
          </div>
          {/* Basic Information Section */}

          <Separator className="my-2" />

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => setOpen(false)}
              className="px-8 h-12 text-slate-600 border-slate-300 hover:bg-slate-50"
            >
              Hủy Bỏ
            </Button>
            <Button type="submit" disabled={loading} className="px-8 h-12 bg-blue-600 hover:bg-blue-700 shadow-lg">
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang cập nhật...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Edit className="h-4 w-4" />
                  <span>Cập Nhật Tiện Ích</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}