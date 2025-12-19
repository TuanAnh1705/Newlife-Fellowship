"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import api from "@/lib/api"
import toast from "react-hot-toast"

interface EditPolicyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: {
    id: number
    policyDescription: string
    hotel: { id: number; name: string }
  }
  onUpdated: () => void
}

const EditPolicyDialog = ({
  open,
  onOpenChange,
  policy,
  onUpdated,
}: EditPolicyDialogProps) => {
  const [description, setDescription] = useState(policy.policyDescription)

  const handleUpdate = async () => {
    if (!description.trim()) {
      toast.error("Mô tả không được để trống")
      return
    }

    try {
      await api.put(`/api/hotel-policies/${policy.id}`, {
        policyDescription: description,
      })
      toast.success("Đã cập nhật chính sách")
      onUpdated()
      onOpenChange(false)
    } catch {
      toast.error("Cập nhật thất bại")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sửa Chính Sách #{policy.id}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Khách Sạn</Label>
            <Input disabled value={policy.hotel.name} />
          </div>

          <div>
            <Label>Mô Tả</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleUpdate}>Cập Nhật</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default EditPolicyDialog
