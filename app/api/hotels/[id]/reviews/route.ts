import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@/generated/prisma"

const prisma = new PrismaClient()

type Params = Promise<{ id: string }>

/* ======================
   Helper
   ====================== */
function parseHotelId(id: string): number {
  const hotelId = Number(id)
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    throw new Error("Invalid hotel ID")
  }
  return hotelId
}

/* ======================
   GET
   ====================== */
export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    // 1️⃣ Await params (bắt buộc Next 15)
    const { id } = await params
    const hotelId = parseHotelId(id)

    // 2️⃣ Query reviews
    const reviews = await prisma.review.findMany({
      where: { hotelId },
      include: {
        customer: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { reviewDate: "desc" },
    })

    // 3️⃣ Tính rating
    const averageRating =
      reviews.length === 0
        ? 0
        : reviews.reduce(
            (sum, r) => sum + Number(r.rating || 0),
            0
          ) / reviews.length

    // 4️⃣ Response
    return NextResponse.json({
      reviews,
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews: reviews.length,
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)

    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    )
  }
}
