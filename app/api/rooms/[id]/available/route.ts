import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    // 1️⃣ Await params (bắt buộc Next.js 15)
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json(
        { error: "Invalid room ID" },
        { status: 400 }
      )
    }

    // 2️⃣ Validate query params
    const searchParams = req.nextUrl.searchParams
    const checkIn = searchParams.get("checkIn")
    const checkOut = searchParams.get("checkOut")

    if (!checkIn || !checkOut) {
      return NextResponse.json(
        { error: "Missing dates" },
        { status: 400 }
      )
    }

    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid date format" },
        { status: 400 }
      )
    }

    // 3️⃣ Check overlapping booking
    const overlappingBooking = await prisma.booking.findFirst({
      where: {
        statusId: 2, // confirmed
        bookingDetails: {
          some: {
            roomId,
          },
        },
        AND: [
          { checkInExpected: { lt: checkOutDate } },
          { checkOutExpected: { gt: checkInDate } },
        ],
      },
      select: {
        id: true,
        checkInExpected: true,
        checkOutExpected: true,
      },
    })

    const available = !overlappingBooking

    // 4️⃣ Response
    return NextResponse.json({
      available,
      ...(overlappingBooking && {
        conflictingBooking: {
          id: overlappingBooking.id,
          checkIn: overlappingBooking.checkInExpected,
          checkOut: overlappingBooking.checkOutExpected,
        },
      }),
    })
  } catch (error) {
    console.error("Availability check error:", error)
    return NextResponse.json(
      { error: "Failed to check availability" },
      { status: 500 }
    )
  }
}
