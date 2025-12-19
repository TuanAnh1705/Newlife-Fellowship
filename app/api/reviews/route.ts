import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@/generated/prisma"
import { verifyToken } from "@/lib/jwt"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    
    const accessToken = request.cookies.get("accessToken")?.value
    
    if (!accessToken) {
      return NextResponse.json(
        { error: "Unauthorized - Please login to review" },
        { status: 401 }
      )
    }

    
    const decoded = verifyToken(accessToken)
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { hotelId, bookingId, rating, comments } = body

   
    if (!hotelId || !rating) {
      return NextResponse.json(
        { error: "Hotel ID and rating are required" },
        { status: 400 }
      )
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { customer: true }
    })

    if (!user?.customerId) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      )
    }

    if (bookingId) {
      const booking = await prisma.booking.findUnique({
        where: { id: parseInt(bookingId) },
        include: {
          payments: true,
          bookingDetails: {
            include: {
              room: {
                include: {
                  hotel: true
                }
              }
            }
          }
        }
      })

      if (!booking) {
        return NextResponse.json(
          { error: "Booking not found" },
          { status: 404 }
        )
      }

      if (booking.customerId !== user.customerId) {
        return NextResponse.json(
          { error: "This booking does not belong to you" },
          { status: 403 }
        )
      }

      const hasCompletedPayment = booking.payments.some(
        payment => payment.status === 'completed'
      )

      if (!hasCompletedPayment) {
        return NextResponse.json(
          { error: "You can only review after payment is completed" },
          { status: 400 }
        )
      }

      const bookingHotelId = booking.bookingDetails[0]?.room?.hotel?.id
      if (bookingHotelId !== parseInt(hotelId)) {
        return NextResponse.json(
          { error: "Hotel ID does not match booking" },
          { status: 400 }
        )
      }
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        customerId: user.customerId,
        hotelId: parseInt(hotelId),
      }
    })

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this hotel" },
        { status: 400 }
      )
    }

    const review = await prisma.review.create({
      data: {
        customerId: user.customerId,
        hotelId: parseInt(hotelId),
        rating: parseInt(rating),
        comments: comments || null,
        reviewDate: new Date(),
      },
      include: {
        customer: {
          select: {
            name: true,
            email: true,
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      review,
    }, { status: 201 })

  } catch (error) {
    console.error("Error creating review:", error)
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}