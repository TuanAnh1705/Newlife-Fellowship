"use client"

import { useState } from "react"
import api from "@/lib/api"
import toast from "react-hot-toast"
import * as LucideIcons from "lucide-react"
import { CheckCircle2, Loader2, Palette, Plus, Sparkles, type LucideIcon } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { serviceIconCategories } from "./iconCategories"

interface AddServiceDialogProps {
  onSuccess: () => void
  children?: React.ReactNode
}


export default function AddServiceDialog({ onSuccess, children }: AddServiceDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>("Dịch vụ cơ bản")
  const [serviceName, setServiceName] = useState("")
  const [price, setPrice] = useState("")
  const [icon, setIcon] = useState("")

  const getIconComponent = (iconName: string) => {
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons] as LucideIcon
    return IconComponent || LucideIcons.HelpCircle
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!serviceName.trim() || !icon) {
      toast.error("Vui lòng nhập tên dịch vụ và chọn icon")
      return
    }

    try {
      setLoading(true)
      await api.post("/api/services", {
        serviceName: serviceName.trim(),
        price: Number(price) || 0,
        icon,
      })
      toast.success("Thêm dịch vụ thành công")
      setOpen(false)
      setServiceName("")
      setPrice("")
      setIcon("")
      onSuccess()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Không thể thêm dịch vụ")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children ? children : (
        <Button variant="default" className="space-x-2">
          <Plus className="h-4 w-4" />
          <span>Thêm Dịch vụ</span>
        </Button>
        )}
      </DialogTrigger>
      <DialogContent className="w-[80vw] !max-w-none h-[85vh] overflow-y-auto rounded-2xl p-0 shadow-2xl bg-gradient-to-br from-white to-slate-50">
        <DialogHeader className="px-6 pt-6 pb-1 bg-gradient-to-r from-primary/5 to-primary/10 rounded-t-2xl">
          <div className="flex items-center space-x-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-3xl font-bold text-slate-900">Thêm Dịch Vụ mới</DialogTitle>
              <p className="text-slate-600 mt-1">Tạo dịch vụ mới cho khách hàng</p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-8 pb-6 pt-4 space-y-6 flex flex-col justify-between h-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Cột trái: Nhập tên, giá */}
            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-white/50">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-slate-800">Thông Tin Dịch Vụ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label htmlFor="serviceName">Tên dịch vụ *</Label>
                    <Input
                      id="serviceName"
                      placeholder="VD: Giặt ủi, Đưa đón sân bay..."
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="price">Giá</Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="VD: 200000"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cột phải: chọn icon */}
            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-white/50">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Palette className="h-5 w-5 text-primary" />
                      <span>Chọn Icon</span>
                    </div>
                    {icon && (
                      <Badge variant="secondary" className="text-xs flex items-center gap-1">
                        {(() => {
                          const IconComponent = getIconComponent(icon)
                          return <IconComponent className="h-3 w-3" />
                        })()}
                        {icon}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(serviceIconCategories).map((category) => (
                      <Button
                        key={category}
                        type="button"
                        variant={selectedCategory === category ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </Button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {serviceIconCategories[selectedCategory as keyof typeof serviceIconCategories].map((iconName) => {
                      const IconComponent = getIconComponent(iconName)
                      const isSelected = icon === iconName
                      return (
                        <div
                          key={iconName}
                          className={`relative p-5 min-w-[90px] rounded-xl border-2 cursor-pointer transition-all duration-200 flex flex-col items-center gap-3 ${
                            isSelected
                              ? "border-blue-500 bg-blue-50 shadow-sm"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                          onClick={() => setIcon(icon === iconName ? "" : iconName)}
                        >
                          <IconComponent className={`h-5 w-5 ${isSelected ? "text-primary" : "text-slate-600"}`} />
                          <span
                            className={`text-xs font-medium truncate w-full text-center ${
                              isSelected ? "text-primary" : "text-slate-500"
                            }`}
                          >
                            {iconName}
                          </span>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1">
                              <CheckCircle2 className="h-4 w-4 text-primary bg-white rounded-full" />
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
          <div className="flex justify-end gap-4 pt-4 border-t border-slate-200">
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>
              Hủy Bỏ
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang tạo...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Tạo Dịch Vụ</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
