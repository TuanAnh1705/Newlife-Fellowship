import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"
import * as jose from "jose"

// Hàm helper kiểm tra đăng nhập (Phiên bản đầy đủ, hỗ trợ accessToken và Header)
async function getCurrentUser(req: Request) {
  try {
    let token: string | undefined

    // 1. Ưu tiên lấy từ Header (Authorization: Bearer <token>)
    const authHeader = req.headers.get("authorization")
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]
    }

    // 2. Nếu không có Header, tìm trong Cookie (Kiểm tra đủ các tên)
    if (!token) {
      const cookieStore = await cookies()
      token = cookieStore.get("accessToken")?.value || 
              cookieStore.get("token")?.value || 
              cookieStore.get("access_token")?.value
    }

    if (!token) return null

    // 3. Giải mã Token
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "secret")
    
    try {
      const { payload } = await jose.jwtVerify(token, secret)
      
      // Lấy ID user từ payload
      const userId = payload.id || payload.userId || payload.sub

      if (!userId) return null

      // 4. Tìm User trong DB
      const user = await prisma.user.findUnique({
        where: { id: Number(userId) },
        include: { customer: true }
      })

      return user?.customer

    } catch (verifyError) {
      console.error("Token verify error:", verifyError)
      return null
    }

  } catch (error) {
    console.error("Auth Check Error:", error)
    return null
  }
}

export async function GET(req: Request) {
  try {
    // Gọi hàm helper đã được nâng cấp
    const customer = await getCurrentUser(req)
    
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Lấy danh sách favorite kèm thông tin khách sạn
    const favorites = await prisma.favorite.findMany({
      where: {
        customerId: customer.id
      },
      include: {
        hotel: {
          include: {
            rooms: {
              select: { price: true } // Lấy giá để hiển thị "Giá từ..."
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Map lại dữ liệu để trả về frontend gọn gàng
    const data = favorites.map(fav => ({
      ...fav.hotel,
      // Tính giá thấp nhất trong các phòng của khách sạn đó
      lowestPrice: fav.hotel.rooms.length > 0 
        ? Math.min(...fav.hotel.rooms.map(r => r.price)) 
        : 0,
      favoriteId: fav.id 
    }))

    return NextResponse.json(data)
  } catch (error) {
    console.error("Fetch favorites error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}