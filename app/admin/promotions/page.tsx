/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { AddPromotionDialog } from "./components/AddPromotionDialog"
import { EditPromotionDialog } from "./components/EditPromotionDialog"
import { DeletePromotionButton } from "./components/DeletePromotionButton"
import { ApplyPromotionDialog } from "./components/ApplyPromotionDialog"
import { DeletePromotionAppliedButton } from "./components/DeletePromotionAppliedButton"
import { Button } from "@/components/ui/button"

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [applied, setApplied] = useState([])
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [rooms, setRooms] = useState<any[]>([])
  const [refresh, setRefresh] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<any | null>(null)


  const fetchData = async () => {
    const [promoRes, appliedRes, roomsRes] = await Promise.all([
      fetch("/api/promotions").then(res => res.json()),
      fetch("/api/promotion-applied").then(res => res.json()),
      fetch("/api/rooms").then(res => res.json()),
    ])

    setPromotions(promoRes)
    setApplied(appliedRes)
    setRooms(roomsRes.rooms || [])
  }

  useEffect(() => {
    fetchData()
  }, [refresh])


  return (
    <div className="p-6 space-y-6">
      <Tabs defaultValue="promotion">
        <TabsList className="w-full flex gap-4 border-b pb-1">
          <TabsTrigger
            value="promotion"
            className="min-w-[180px] px-4 py-3 rounded-t-md text-base font-medium text-center 
      data-[state=active]:bg-white 
      data-[state=active]:shadow-md 
      data-[state=active]:border 
      data-[state=active]:border-b-transparent"
          >
            Danh sách khuyến mãi
          </TabsTrigger>

          <TabsTrigger
            value="applied"
            className="min-w-[180px] px-4 py-3 rounded-t-md text-base font-medium text-center 
      data-[state=active]:bg-white 
      data-[state=active]:shadow-md 
      data-[state=active]:border 
      data-[state=active]:border-b-transparent"
          >
            Đã áp dụng
          </TabsTrigger>
        </TabsList>




        {/* Tab 1: Danh sách khuyến mãi */}
        <TabsContent value="promotion">
          <div className="flex justify-between items-center my-4">
            <h2 className="text-xl font-semibold">Danh sách khuyến mãi</h2>
            <AddPromotionDialog onPromotionAdded={() => setRefresh(!refresh)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 place-items-start">
            {promotions.map((promo: any) => (
              <div
                key={promo.id}
                className="w-full rounded-xl border p-5 shadow-sm bg-white space-y-3 hover:shadow-md transition-all"
              >
                <div className="text-lg font-semibold text-primary">
                  {promo.description}
                </div>

                <div className="text-sm text-muted-foreground">
                  Giảm: <span className="font-medium text-black">{promo.discount}%</span>
                </div>

                <div className="text-sm text-muted-foreground">
                  Hiệu lực:{" "}
                  <span className="text-black">
                    {new Date(promo.startDate).toLocaleDateString("vi-VN")} →{" "}
                    {new Date(promo.endDate).toLocaleDateString("vi-VN")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => setEditingPromotion(promo)}>
                    Chỉnh sửa
                  </Button>
                  <DeletePromotionButton id={promo.id} onSuccess={() => setRefresh(!refresh)} />
                  <ApplyPromotionDialog promotionId={promo.id} onSuccess={() => setRefresh(!refresh)} />
                </div>
              </div>

            ))}

            {editingPromotion && (
              <EditPromotionDialog
                promotion={editingPromotion}
                onUpdated={() => {
                  setRefresh(!refresh)
                  setEditingPromotion(null)
                }}
                onClose={() => setEditingPromotion(null)}
              />
            )}

          </div>
        </TabsContent>

        {/* Tab 2: Danh sách đã áp dụng */}
        <TabsContent value="applied" className="mt-4">
          <h2 className="text-xl font-semibold my-4">Danh sách áp dụng khuyến mãi</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-items-start">
            {applied.map((item: any) => (
              <div
                key={item.id}
                className="w-[320px] bg-white rounded-xl border p-5 shadow-sm space-y-3 hover:shadow-md transition-all"
              >

                <div className="text-sm text-muted-foreground">
                  Mã Phòng:{" "}
                  <span className="text-black font-medium">
                    {item.roomId}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground">
                  Loại:{" "}
                  <span className="text-black font-medium">
                    {item.room?.roomType || `#${item.roomId}`}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground">
                  Khuyến mãi áp dụng:{" "}
                  <span className="text-black font-medium">
                    {item.promotion?.description}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground">
                  Giảm:{" "}
                  <span className="text-black font-medium">
                    {item.promotion?.discount}%
                  </span>
                </div>

                <div className="pt-2">
                  <DeletePromotionAppliedButton
                    id={item.id}
                    onSuccess={() => setRefresh(!refresh)}
                  />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>


      </Tabs>
    </div>
  )
}
