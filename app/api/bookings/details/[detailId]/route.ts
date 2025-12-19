import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ detailId: string }> }
) {
  const { detailId: detailIdParam } = await params
  const detailId = Number(detailIdParam)
  
  if (isNaN(detailId)) {
    return NextResponse.json({ error: "Invalid detailId" }, { status: 400 })
  }

  const bookingDetail = await prisma.bookingDetail.findUnique({
    where: { id: detailId },
    include: {
      room: true,
      services: { include: { service: true } },
      booking: true,
    },
  })

  if (!bookingDetail) {
    return NextResponse.json({ error: "Booking detail not found" }, { status: 404 })
  }

  const roomPrice = Number(bookingDetail.unitPrice) * (bookingDetail.quantity ?? 1)
  const servicesTotal = bookingDetail.services.reduce(
    (sum, s) => sum + Number(s.service.price) * s.quantity,
    0
  )

  return NextResponse.json({
    bookingDetailId: bookingDetail.id,
    bookingId: bookingDetail.bookingId,
    room: {
      id: bookingDetail.room.id,
      roomType: bookingDetail.room.roomType, 
      unitPrice: Number(bookingDetail.unitPrice),
    },
    quantity: bookingDetail.quantity,
    totalPrice: roomPrice + servicesTotal,
    services: bookingDetail.services.map((s) => ({
      id: s.service.id,
      name: s.service.serviceName,
      price: Number(s.service.price),
      quantity: s.quantity,
    })),
  })
}