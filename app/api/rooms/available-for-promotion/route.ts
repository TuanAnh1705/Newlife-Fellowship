import { prisma } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const roomsWithPromotion = await prisma.promotionApplied.findMany({
      select: { roomId: true },
    })

    const roomIdsWithPromotion = roomsWithPromotion.map(item => item.roomId)

    const availableRooms = await prisma.room.findMany({
      where: {
        id: { notIn: roomIdsWithPromotion },
      },
      include: {
        hotel: true, 
      },
    })

    return NextResponse.json(availableRooms)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ error: "Lỗi khi lấy danh sách phòng khả dụng" }, { status: 500 })
  }
}
