import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"
import * as jose from "jose"

// ... (Giữ nguyên hàm getCurrentUser như cũ) ...
async function getCurrentUser(req: Request) {
  try {
    let token: string | undefined
    const authHeader = req.headers.get("authorization")
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]
    }
    if (!token) {
      const cookieStore = await cookies()
      token = cookieStore.get("accessToken")?.value || 
              cookieStore.get("token")?.value || 
              cookieStore.get("access_token")?.value
    }
    if (!token) return null

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "secret")
    const { payload } = await jose.jwtVerify(token, secret)
    const userId = payload.id || payload.userId || payload.sub
    if (!userId) return null

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      include: { customer: true }
    })
    return user
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return null
  }
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser(req)
    if (!user || !user.customerId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const customerData = await prisma.customer.findUnique({
      where: { id: user.customerId },
      include: {
        bookings: {
          include: {
            status: true,
            bookingDetails: {
              include: {
                room: { include: { hotel: true } }
              }
            },
            // Include thêm Payments để tính tiền chính xác
            payments: {
              where: { status: 'completed' } // Chỉ lấy giao dịch thành công
            }
          },
          orderBy: { createdAt: 'desc' }
        },
        reviews: {
          include: { hotel: true },
          orderBy: { reviewDate: 'desc' }
        },
        favorites: {
          include: { hotel: true }
        }
      }
    })

    if (!customerData) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    // --- SỬA LẠI LOGIC TÍNH TIỀN TẠI ĐÂY ---
    
    let totalSpent = 0
    const monthlyStats = new Map<string, number>()

    customerData.bookings.forEach(booking => {
      // Tính tổng tiền từ các giao dịch thanh toán thành công (Payment table)
      // Thay vì lấy booking.totalPrice (có thể chưa trả tiền)
      const bookingPaidAmount = booking.payments.reduce((sum, p) => sum + Number(p.amount), 0)
      
      if (bookingPaidAmount > 0) {
        totalSpent += bookingPaidAmount

        // Thống kê theo tháng dựa trên ngày thanh toán (hoặc ngày tạo booking nếu muốn đơn giản)
        // Ở đây tôi dùng ngày tạo booking để nhóm
        const date = new Date(booking.createdAt)
        const key = `${date.getMonth() + 1}/${date.getFullYear()}`
        const current = monthlyStats.get(key) || 0
        monthlyStats.set(key, current + bookingPaidAmount)
      }
    })

    // Convert Map sang Array cho Recharts
    const chartData = Array.from(monthlyStats.entries()).map(([name, value]) => ({
      name,
      total: value
    })).reverse().slice(0, 6)

    const stats = {
      totalBookings: customerData.bookings.length,
      totalSpent: totalSpent, // Số tiền thực tế đã trả
      totalReviews: customerData.reviews.length,
      totalFavorites: customerData.favorites.length,
      // Đếm số khách sạn đã ở (dựa trên booking đã có thanh toán)
      visitedHotels: new Set(
        customerData.bookings
          .filter(b => b.payments.length > 0)
          .map(b => b.bookingDetails[0]?.room?.hotel?.name)
      ).size
    }

    return NextResponse.json({
      profile: {
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        joinDate: user.createdAt,
      },
      stats,
      chartData,
      bookings: customerData.bookings,
      reviews: customerData.reviews
    })

  } catch (error) {
    console.error("Profile Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}