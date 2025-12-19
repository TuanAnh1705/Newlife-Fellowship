/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import api from "@/lib/api"
import React, { useEffect, useState } from "react"
import toast from "react-hot-toast"
import * as LucideIcons from "lucide-react"
import { CheckCircle2, Edit, Loader2, Palette, Sparkles } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

interface EditServiceDialogProps {
  service: {
    id: number
    serviceName: string
    price: number
    icon: string
  }
  onServiceUpdated: () => void
}

interface FormData {
  serviceName: string
  price: number
  icon: string
}

const iconCategories = {
  "Dịch vụ cơ bản": ["Car", "Users", "Clock", "Bell", "Key", "Briefcase"],
  "Giải trí": ["Waves", "Music", "Tv", "GameController2", "Camera", "Headphones"],
  "Ăn uống": ["Coffee", "Utensils", "Wine", "ChefHat", "IceCream", "Pizza"],
  "Tiện nghi": ["Bed", "Bath", "AirVent", "Thermometer", "Shirt", "Scissors"],
  Khác: ["Star", "Heart", "Home", "Building", "MapPin"],
}

export default function EditServiceDialog({ service, onServiceUpdated }: EditServiceDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("Dịch vụ cơ bản")
  const [formData, setFormData] = useState<FormData>({
    serviceName: "",
    price: 0,
    icon: ""
  })

  useEffect(() => {
    if (service) {
      setFormData({
        serviceName: service.serviceName,
        price: service.price,
        icon: service.icon || "",
      })
      const categoryWithIcon = Object.entries(iconCategories).find(([, icons]) => icons.includes(service.icon))
      if (categoryWithIcon) {
        setSelectedCategory(categoryWithIcon[0])
      }
    }
  }, [service])

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getIconComponent = (iconName: string) => {
    return (LucideIcons as any)[iconName] as React.FC<React.SVGProps<SVGSVGElement>> || LucideIcons.HelpCircle
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.serviceName.trim() || !formData.icon) {
      toast.error("Vui lòng nhập tên dịch vụ và chọn icon")
      return
    }
    try {
      setLoading(true)
      const res = await api.put(`/api/services/${service.id}`, {
        serviceName: formData.serviceName.trim(),
        price: Number(formData.price),
        icon: formData.icon
      })
      if (res.data.success) {
        toast.success("Cập nhật dịch vụ thành công")
        setOpen(false)
        onServiceUpdated()
      } else {
        toast.error("Có lỗi xảy ra khi cập nhật dịch vụ")
      }
    } catch (error: any) {
      console.error("Error updating service:", error)
      toast.error(error.response?.data?.error || "Không thể cập nhật dịch vụ")
    } finally {
      setLoading(false)
    }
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
        <DialogHeader className="px-8 pt-8 pb-6 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-2xl">
          <div className="flex items-center space-x-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <Edit className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-3xl font-bold text-slate-900">Chỉnh Sửa Dịch Vụ</DialogTitle>
              <p className="text-slate-600 mt-1">Cập nhật thông tin dịch vụ {service.serviceName}</p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-8 pb-6 pt-4 space-y-6 flex flex-col justify-between h-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Info Card */}
            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-white/50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center space-x-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    <span>Thông Tin Dịch Vụ</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="serviceName">Tên dịch vụ *</Label>
                    <Input
                      id="serviceName"
                      value={formData.serviceName}
                      onChange={e => handleInputChange("serviceName", e.target.value)}
                      required
                      className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="price">Giá (VND)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={e => handleInputChange("price", Number(e.target.value))}
                      required
                      className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Icon Card */}
            <div className="space-y-6">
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
                    {Object.keys(iconCategories).map(category => (
                      <Button
                        key={category}
                        type="button"
                        size="sm"
                        variant={selectedCategory === category ? "default" : "outline"}
                        onClick={() => setSelectedCategory(category)}
                        className="text-xs"
                      >
                        {category}
                      </Button>
                    ))}
                  </div>

                  {/* Icon Grid */}
                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {iconCategories[selectedCategory as keyof typeof iconCategories].map(iconName => {
                      const IconComponent = getIconComponent(iconName)
                      const isSelected = formData.icon === iconName
                      return (
                        <div
                          key={iconName}
                          className={`relative p-5 min-w-[90px] rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md flex flex-col items-center gap-3 ${isSelected ? "border-blue-500 bg-blue-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"}`}
                          onClick={() => handleInputChange("icon", formData.icon === iconName ? "" : iconName)}
                        >
                          <IconComponent className={`h-5 w-5 ${isSelected ? "text-blue-600" : "text-slate-600"}`} />
                          <span className={`text-xs font-medium truncate w-full text-center ${isSelected ? "text-blue-600" : "text-slate-500"}`}>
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

          <Separator className="my-2" />

          <div className="flex justify-end gap-4 pt-4">
            <Button variant="outline" type="button" onClick={() => setOpen(false)} className="px-8 h-12 text-slate-600 border-slate-300 hover:bg-slate-50">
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
                  <span>Cập Nhật Dịch Vụ</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
