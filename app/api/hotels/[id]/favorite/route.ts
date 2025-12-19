import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"
import * as jose from "jose"

/* ======================
   Helpers
   ====================== */
function parseHotelId(id: string): number {
  const hotelId = Number(id)
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    throw new Error("Invalid hotel ID")
  }
  return hotelId
}

/* ======================
   Auth
   ====================== */
async function getCurrentUser(req: Request) {
  try {
    let token: string | undefined

    // 1️⃣ Header
    const authHeader = req.headers.get("authorization")
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]
    }

    // 2️⃣ Cookie
    if (!token) {
      const cookieStore = await cookies()
      token =
        cookieStore.get("accessToken")?.value ||
        cookieStore.get("token")?.value ||
        cookieStore.get("access_token")?.value
    }

    if (!token) return null

    // 3️⃣ Verify JWT
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "secret"
    )

    const { payload } = await jose.jwtVerify(token, secret)

    const userId = payload.id || payload.userId || payload.sub
    if (!userId) return null

    // 4️⃣ DB
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      include: { customer: true },
    })

    return user?.customer ?? null
  } catch (error) {
    console.error("Auth error:", error)
    return null
  }
}

/* ======================
   GET: Check liked
   ====================== */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const hotelId = parseHotelId(id)

    const customer = await getCurrentUser(req)
    if (!customer) return NextResponse.json({ isLiked: false })

    const favorite = await prisma.favorite.findUnique({
      where: {
        customerId_hotelId: {
          customerId: customer.id,
          hotelId,
        },
      },
    })

    return NextResponse.json({ isLiked: !!favorite })
  } catch {
    return NextResponse.json({ isLiked: false })
  }
}

/* ======================
   POST: Toggle like
   ====================== */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const hotelId = parseHotelId(id)

    const customer = await getCurrentUser(req)
    if (!customer) {
      return NextResponse.json(
        { message: "Vui lòng đăng nhập" },
        { status: 401 }
      )
    }

    const customerId = customer.id

    const existing = await prisma.favorite.findUnique({
      where: {
        customerId_hotelId: { customerId, hotelId },
      },
    })

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } })
      return NextResponse.json({
        isLiked: false,
        message: "Đã bỏ yêu thích",
      })
    }

    await prisma.favorite.create({
      data: { customerId, hotelId },
    })

    return NextResponse.json({
      isLiked: true,
      message: "Đã thêm vào yêu thích",
    })
  } catch (error) {
    console.error("Toggle favorite error:", error)
    return NextResponse.json(
      { message: "Có lỗi xảy ra" },
      { status: 500 }
    )
  }
}
