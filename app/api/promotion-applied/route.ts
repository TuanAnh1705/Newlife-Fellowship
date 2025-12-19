import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const data = await prisma.promotionApplied.findMany({
      include: {
        promotion: true,
        room: true, 
      },
    })
    return NextResponse.json(data)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ error: "Lỗi khi lấy danh sách" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { promotionId, roomId } = body

    if (!promotionId || !roomId) {
      return NextResponse.json({ error: "Thiếu promotionId hoặc roomId" }, { status: 400 })
    }

    // 1. Kiểm tra promotion và room tồn tại
    const promotion = await prisma.promotion.findUnique({
      where: { id: Number(promotionId) },
    })
    
    const room = await prisma.room.findUnique({
        where: { id: Number(roomId) },
        include: { hotel: true }
    })

    if (!promotion || !room) {
      return NextResponse.json({ error: "Dữ liệu không tồn tại" }, { status: 404 })
    }

    const today = new Date()
    if (promotion.endDate && new Date(promotion.endDate) < today) {
      return NextResponse.json({ error: "Khuyến mãi đã hết hạn" }, { status: 400 })
    }

    // 2. Tạo PromotionApplied
    const created = await prisma.promotionApplied.create({
      data: {
        promotionId: Number(promotionId),
        roomId: Number(roomId),
      },
      include: {
        promotion: true,
        room: true,
      },
    })

    // TẠO THÔNG BÁO BROADCAST
    // userId = null thông báo cho tất cả mọi người
    await prisma.systemNotification.create({
        data: {
            userId: null, 
            message: `🔥 HOT: ${room.hotel?.name} vừa tung khuyến mãi giảm ${promotion.discount}% cho phòng ${room.roomType}! Đặt ngay!`,
            notificationDate: new Date(),
        }
    })

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Lỗi khi tạo mới" }, { status: 500 })
  }
}
