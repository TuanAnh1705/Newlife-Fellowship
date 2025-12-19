import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ bookingId: string }>

/* ======================
   Helper: parse & validate ID
   ====================== */
function parseBookingId(id: string): number {
  const bookingId = Number(id)
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new Error("Invalid booking ID")
  }
  return bookingId
}

/* ======================
   GET
   ====================== */
export async function GET(
  _: Request,
  { params }: { params: Params }
) {
  try {
    // 1️⃣ Await params (bắt buộc với Next 15)
    const { bookingId } = await params
    const id = parseBookingId(bookingId)

    // 2️⃣ Query database
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        bookingDetails: {
          include: {
            room: true,
            services: {
              include: { service: true },
            },
          },
        },
        customer: true,
      },
    })

    // 3️⃣ 404 nếu không tồn tại
    if (!booking) {
      return NextResponse.json(
        { error: `Booking with ID ${id} not found` },
        { status: 404 }
      )
    }

    // 4️⃣ Xử lý chi tiết booking
    const bookingDetails = booking.bookingDetails.map((bd) => {
      const unitPrice = Number(bd.unitPrice)
      const quantity = bd.quantity ?? 1
      const roomTotal = unitPrice * quantity

      const servicesTotal = bd.services.reduce(
        (sum, s) => sum + Number(s.service.price) * s.quantity,
        0
      )

      return {
        bookingDetailId: bd.id,
        room: {
          id: bd.room.id,
          roomType: bd.room.roomType,
          unitPrice,
        },
        quantity,
        totalPrice: roomTotal + servicesTotal,
        services: bd.services.map((s) => ({
          id: s.service.id,
          name: s.service.serviceName,
          price: Number(s.service.price),
          quantity: s.quantity,
        })),
      }
    })

    // 5️⃣ Response
    return NextResponse.json({
      bookingId: booking.id,
      customerId: booking.customerId,
      totalPrice: Number(booking.paymentAmount ?? 0),
      customer: booking.customer
        ? {
            id: booking.customer.id,
            name: booking.customer.name,
            email: booking.customer.email,
            phone: booking.customer.phone,
          }
        : null,
      bookingDetails,
    })
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Internal server error"

    const status = message === "Invalid booking ID" ? 400 : 500

    console.error("Error fetching booking details:", error)

    return NextResponse.json({ error: message }, { status })
  }
}
