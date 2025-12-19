/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import toast from 'react-hot-toast'
import api from '@/lib/api'

interface Room {
  id: number
  roomType: string
  hotel: {
    name: string
  } | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  promotionsApplied: any[]
}

interface ApplyPromotionDialogProps {
  promotionId: number
  onSuccess?: () => void
}

export function ApplyPromotionDialog({
  promotionId,
  onSuccess
}: ApplyPromotionDialogProps) {
  const [open, setOpen] = useState(false)
  const [roomId, setRoomId] = useState<string | undefined>()
  const [availableRooms, setAvailableRooms] = useState<Room[]>([])

  useEffect(() => {
    const fetchAvailableRooms = async () => {
      try {
        const res = await fetch('/api/rooms/available-for-promotion')
        const data = await res.json()
        setAvailableRooms(data)
      } catch (err) {
        toast.error('Không thể tải danh sách phòng')
      }
    }

    fetchAvailableRooms()
  }, [])

  const handleApply = async () => {
    if (!roomId) {
      toast.error('Vui lòng chọn phòng để áp dụng')
      return
    }

    try {
      await api.post('/api/promotion-applied', {
        promotionId,
        roomId: Number(roomId)
      })
      toast.success('Áp Dụng Khuyến Mãi Thành Công')
      setOpen(false)
      setRoomId(undefined)
      onSuccess?.()
    } catch (error) {
      toast.error('Áp Dụng Khuyến Mãi Thất Bại')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">Áp dụng khuyến mãi</Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Áp dụng khuyến mãi cho phòng</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Chọn phòng</Label>
            <Select value={roomId} onValueChange={setRoomId}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn phòng" />
              </SelectTrigger>
              <SelectContent>
                {availableRooms.length > 0 ? (
                  availableRooms.map((room) => (
                    <SelectItem key={room.id} value={room.id.toString()}>
                       Mã Phòng: {room.id}
                       {` - Loại ${room.roomType}`}
                      {room.hotel?.name ? ` - KS ${room.hotel.name}` : ''}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-2 text-sm text-muted-foreground">
                    Không có phòng khả dụng
                  </div>
                )}

              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleApply} className="w-full">
            Áp dụng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
