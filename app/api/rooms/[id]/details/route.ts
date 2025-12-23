import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

export async function GET(
  req: Request,
  { params }: { params: Params }
) {
  try {
    // 1️⃣ Đợi params theo chuẩn Next.js 15
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json(
        { error: "ID phòng không hợp lệ" },
        { status: 400 }
      )
    }

    // 2️⃣ Truy vấn Room và include Promotions để tính giá giảm
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { 
        hotel: true,
        // Quan trọng: Phải include promotion để lấy % giảm giá
        promotionsApplied: {
          include: {
            promotion: true
          }
        }
      },
    })

    if (!room) {
      return NextResponse.json(
        { error: "Không tìm thấy phòng" },
        { status: 404 }
      )
    }

    // 3️⃣ Logic tính toán giá (Đồng bộ với logic bên api/rooms/[id])
    const originalPrice = Number(room.price)
    
    // Lấy chiết khấu từ chương trình khuyến mãi đầu tiên (nếu có)
    const discountPercent = Number(
      room.promotionsApplied?.[0]?.promotion?.discount ?? 0
    )
    
    // Tính giá cuối cùng sau khi giảm
    const finalPrice = originalPrice * (1 - discountPercent / 100)

    // 4️⃣ Truy vấn danh sách dịch vụ bổ sung
    const services = await prisma.service.findMany()

    // 5️⃣ Trả về dữ liệu đã bao gồm giá sau giảm
    return NextResponse.json({
      room: {
        id: room.id,
        hotelName: room.hotel?.name || "N/A",
        hotelAddress: room.hotel?.address || "",
        roomType: room.roomType,
        unitPrice: originalPrice, // Giá gốc
        finalPrice: finalPrice,    // Giá đã giảm (Cần hiển thị cái này ở BookRoomPage)
        discountPercent: discountPercent,
      },
      services: services.map((s) => ({
        id: s.id,
        serviceName: s.serviceName,
        price: Number(s.price ?? 0),
        icon: s.icon,
      })),
    })
  } catch (error) {
    console.error("Error fetching room details:", error)
    return NextResponse.json(
      { error: "Lỗi hệ thống khi tải chi tiết phòng" },
      { status: 500 }
    )
  }
}