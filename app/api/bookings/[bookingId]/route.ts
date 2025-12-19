import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ bookingId: string }>

/* ======================
   Helper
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
    const { bookingId } = await params
    const id = parseBookingId(bookingId)

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
        bookingDetails: {
          include: {
            room: {
              include: {
                hotel: true,
              },
            },
            services: {
              include: {
                service: true,
              },
            },
          },
        },
        payments: {
          orderBy: { paymentDate: "desc" },
          take: 1,
        },
        status: true,
      },
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }

    const detail = booking.bookingDetails[0]

    return NextResponse.json({
      id: booking.id,
      customerId: booking.customerId,

      customer: booking.customer
        ? {
            id: booking.customer.id,
            name: booking.customer.name,
            email: booking.customer.email,
            phone: booking.customer.phone,
          }
        : null,

      checkInExpected: booking.checkInExpected,
      checkOutExpected: booking.checkOutExpected,
      checkInActual: booking.checkInActual,
      checkOutActual: booking.checkOutActual,

      totalPrice: booking.totalPrice,
      paymentAmount: booking.paymentAmount,
      paymentMethod: booking.paymentMethod,
      paymentDate: booking.paymentDate,

      status: booking.status?.statusName ?? "Unknown",
      statusId: booking.statusId,

      room: detail
        ? {
            id: detail.room.id,
            roomType: detail.room.roomType,
            price: detail.room.price,
            hotel: detail.room.hotel
              ? {
                  id: detail.room.hotel.id,
                  name: detail.room.hotel.name,
                  address: detail.room.hotel.address,
                }
              : null,
          }
        : null,

      services:
        detail?.services.map((bs) => ({
          id: bs.service.id,
          name: bs.service.serviceName,
          price: bs.service.price,
          quantity: bs.quantity,
        })) ?? [],

      payment: booking.payments[0]
        ? {
            id: booking.payments[0].id,
            amount: booking.payments[0].amount,
            method: booking.payments[0].paymentMethod,
            status: booking.payments[0].status,
            date: booking.payments[0].paymentDate,
            stripePaymentIntentId:
              booking.payments[0].stripePaymentIntentId,
          }
        : null,

      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
    })
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch booking details"

    const status = message === "Invalid booking ID" ? 400 : 500

    return NextResponse.json({ error: message }, { status })
  }
}
