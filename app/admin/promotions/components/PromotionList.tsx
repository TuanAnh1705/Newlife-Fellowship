"use client"

import api from "@/lib/api"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Pencil, Percent, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { AddPromotionDialog } from "./AddPromotionDialog"
import { EditPromotionDialog } from "./EditPromotionDialog"

interface Promotion {
    id: string
    description: string 
    discount: number
    startDate : string
    endDate: string
}

export default function PromotionList () {
    const [promotions, setPromotions] = useState<Promotion[]>([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [editPromotion, setEditPromotion] = useState<Promotion | null>(null)

    const fetchPromotions = async () => {
        try {
            setLoading(true)
            const res = await api.get("/api/promotions")
            setPromotions(res.data || [])
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (error) {
            toast.error("Lỗi khi tải danh sách khuyến mãi")
        }finally{
            setLoading(false)
        }
    }

    const handleDelete = async(id: string) => {
        try {
            setDeletingId(id)
            await api.delete(`/api/promotions/${id}`)
            toast.success("đã xoá khuyến mãi")
            fetchPromotions()
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (error) {
            toast.error("không thể xoá khuyến mãi")
        }finally{
            setDeletingId(null)
        }
    }

    useEffect(() => {
        fetchPromotions()
    },[])

    return(
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold"> Danh Sách Khuyến Mãi</h2>
                <AddPromotionDialog onPromotionAdded = {fetchPromotions}/>
            </div>

           {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : promotions.length === 0 ? (
        <p className="text-muted-foreground">Chưa có khuyến mãi nào.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promotions.map((promo) => {
            const now = new Date()
            const expired = new Date(promo.endDate) < now

            return (
              <Card key={promo.id}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{promo.description}</h3>
                    {expired ? (
                      <Badge variant="destructive">Hết hạn</Badge>
                    ) : (
                      <Badge variant="outline">Đang áp dụng</Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Percent className="h-4 w-4" /> Giảm {promo.discount}%
                  </p>

                  <p className="text-sm">
                    Từ: <span className="font-medium">{format(new Date(promo.startDate), "dd/MM/yyyy")}</span>
                  </p>
                  <p className="text-sm">
                    Đến: <span className="font-medium">{format(new Date(promo.endDate), "dd/MM/yyyy")}</span>
                  </p>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditPromotion(promo)}
                    >
                      <Pencil className="w-4 h-4 mr-1" /> Sửa
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-600"
                      onClick={() => handleDelete(promo.id)}
                      disabled={deletingId === promo.id}
                    >
                      {deletingId === promo.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Trash2 className="h-4 w-4 mr-1" />
                          Xoá
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {editPromotion && (
        <EditPromotionDialog
          promotion={editPromotion}
          onClose={() => setEditPromotion(null)}
          onUpdated={fetchPromotions}
        />
      )}

        </div>
    )
}
