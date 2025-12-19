"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import api from "@/lib/api"
import toast from "react-hot-toast"

interface AddPolicyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

interface Hotel {
  id: number
  name: string
}

const AddPolicyDialog = ({ open, onOpenChange, onCreated }: AddPolicyDialogProps) => {
  const [description, setDescription] = useState("")
  const [hotelId, setHotelId] = useState<number | null>(null)
  const [hotels, setHotels] = useState<Hotel[]>([])

  const fetchHotels = async () => {
    try {
      const res = await api.get("/api/hotels")
      setHotels(res.data.hotels || [])
    } catch {
      toast.error("Không thể tải danh sách khách sạn")
    }
  }

  const handleSubmit = async () => {
    if (!hotelId || !description.trim()) {
      toast.error("Vui lòng nhập đầy đủ thông tin")
      return
    }

    try {
      await api.post("/api/hotel-policies", {
        hotelId,
        policyDescription: description,
      })
      toast.success("Đã thêm chính sách")
      onCreated()
      onOpenChange(false)
      setDescription("")
      setHotelId(null)
    } catch {
      toast.error("Thêm chính sách thất bại")
    }
  }

  useEffect(() => {
    if (open) fetchHotels()
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Thêm Chính Sách Khách Sạn</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Chọn Khách Sạn</Label>
            <select
              className="w-full border px-3 py-2 rounded-md"
              value={hotelId ?? ""}
              onChange={(e) => setHotelId(Number(e.target.value))}
            >
              <option value="" disabled>-- Chọn khách sạn --</option>
              {hotels.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <Label>Mô Tả Chính Sách</Label>
            <Input
              placeholder="Nhập mô tả..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSubmit}>Thêm</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AddPolicyDialog
