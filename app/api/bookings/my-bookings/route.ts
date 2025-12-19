import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@/generated/prisma"
import { verifyToken } from "@/lib/jwt"

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("accessToken")?.value

    console.log("My Bookings API - Token check:", {
      hasToken: !!accessToken,
      tokenPreview: accessToken ? `${accessToken.substring(0, 20)}...` : "none"
    })

    if (!accessToken) {
      console.log("No access token provided")
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const decoded = verifyToken(accessToken)
    if (!decoded) {
      console.log("Token verification failed")
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      )
    }

    console.log("Token verified:", { userId: decoded.userId, role: decoded.role })

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { customerId: true }
    })

    if (!user?.customerId) {
      console.log("Customer not found for user:", decoded.userId)
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      )
    }

    console.log("Customer found:", user.customerId)
    const bookings = await prisma.booking.findMany({
      where: {
        customerId: user.customerId,
      },
      include: {
        status: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        bookingDetails: {
          include: {
            room: {
              include: {
                hotel: {
                  select: {
                    id: true,
                    name: true,
                    address: true,
                    city: true,
                    imageUrls: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    console.log(`Found ${bookings.length} bookings`)

    const bookingsWithReviewStatus = await Promise.all(
      bookings.map(async (booking) => {
        const hotelId = booking.bookingDetails[0]?.room?.hotel?.id

        if (!hotelId) {
          return { ...booking, hasReviewed: false }
        }

        const existingReview = await prisma.review.findFirst({
          where: {
            customerId: user.customerId,
            hotelId: hotelId,
          },
        })

        return {
          ...booking,
          hasReviewed: !!existingReview,
        }
      })
    )

    console.log("Review status checked for all bookings")

    return NextResponse.json({ 
      bookings: bookingsWithReviewStatus 
    }, {
      status: 200
    })

  } catch (error) {
    console.error("Error fetching bookings:", error)
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}