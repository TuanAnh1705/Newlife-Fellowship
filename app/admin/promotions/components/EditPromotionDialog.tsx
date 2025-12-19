"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import toast from "react-hot-toast"
import api from "@/lib/api"

interface EditPromotionDialogProps {
  promotion: {
    id: string
    description: string
    discount: number
    startDate: string
    endDate: string
  }
  onClose: () => void
  onUpdated: () => void
}

export function EditPromotionDialog({ promotion, onClose, onUpdated }: EditPromotionDialogProps) {
  const [description, setDescription] = useState(promotion.description)
  const [discount, setDiscount] = useState(promotion.discount)
  const [startDate, setStartDate] = useState(promotion.startDate.slice(0, 10))
  const [endDate, setEndDate] = useState(promotion.endDate.slice(0, 10))
  const [loading, setLoading] = useState(false)

  const handleUpdate = async () => {
    if (!description || !discount || !startDate || !endDate) {
      toast.error("Vui lòng điền đầy đủ thông tin")
      return
    }

    try {
      setLoading(true)
      await api.put(`/api/promotions/${promotion.id}`, {
        description,
        discount: Number(discount),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      })
      toast.success("Cập nhật khuyến mãi thành công")
      onUpdated()
      onClose()
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast.error("Lỗi khi cập nhật khuyến mãi")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa khuyến mãi</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Mô tả</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Giảm giá mùa hè, v.v..."
            />
          </div>

          <div className="space-y-2">
            <Label>Phần trăm giảm giá (%)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label>Ngày bắt đầu</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Ngày kết thúc</Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Huỷ
            </Button>
            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
