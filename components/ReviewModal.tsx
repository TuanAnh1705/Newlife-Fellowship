/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import api from "@/lib/api"
import toast from "react-hot-toast"

interface ReviewModalProps {
  isOpen: boolean
  onClose: () => void
  hotelId: number
  hotelName: string
  bookingId: number
  onSuccess?: () => void
}

export default function ReviewModal({
  isOpen,
  onClose,
  hotelId,
  hotelName,
  bookingId,
  onSuccess,
}: ReviewModalProps) {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comments, setComments] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Vui lòng chọn số sao đánh giá")
      return
    }

    setLoading(true)

    try {
      await api.post("/api/reviews", {
        hotelId,
        bookingId,
        rating,
        comments: comments.trim() || null,
      })

      toast.success("Đánh giá thành công! 🎉")
      setRating(0)
      setComments("")
      onClose()
      onSuccess?.()
    } catch (error: any) {
      console.error("Review error:", error)
      const errorMessage = error.response?.data?.error || "Đánh giá thất bại"
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Đánh giá khách sạn</DialogTitle>
          <DialogDescription className="text-base">
            Chia sẻ trải nghiệm của bạn tại <span className="font-semibold">{hotelName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">
              Đánh giá của bạn <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-10 h-10 ${
                      star <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-lg font-semibold text-gray-700">
                  {rating}/5
                </span>
              )}
            </div>
            {rating > 0 && (
              <p className="text-sm text-gray-600">
                {rating === 1 && "Rất tệ"}
                {rating === 2 && "Tệ"}
                {rating === 3 && "Bình thường"}
                {rating === 4 && "Tốt"}
                {rating === 5 && "Xuất sắc"}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <label htmlFor="comments" className="text-sm font-medium text-gray-700">
              Nhận xét (tùy chọn)
            </label>
            <Textarea
              id="comments"
              placeholder="Chia sẻ trải nghiệm của bạn về khách sạn..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="min-h-[120px] resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 text-right">
              {comments.length}/500 ký tự
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              disabled={loading || rating === 0}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang gửi...</span>
                </div>
              ) : (
                "Gửi đánh giá"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}