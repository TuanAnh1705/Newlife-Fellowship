"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { Service } from "./ServiceList"

export default function DeleteServiceDialog({ service, onSuccess }: { service: Service; onSuccess: () => void }) {
  const [open, setOpen] = useState(false)

  const handleDelete = async () => {
    await fetch(`/api/services/${service.id}`, { method: "DELETE" })
    setOpen(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Xoá dịch vụ</DialogTitle>
        </DialogHeader>
        <p>
          Bạn có chắc muốn xoá dịch vụ <b>{service.serviceName}</b>?
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Huỷ
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Xoá
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
