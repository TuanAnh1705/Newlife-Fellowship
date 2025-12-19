import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const body = await req.json()
  const { roomId, services } = body as {
    roomId: number
    services: { serviceId: number; quantity: number }[]
  }

  try {
    const room = await prisma.room.findUnique({ where: { id: roomId } })
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const detail = await prisma.bookingDetail.create({
      data: {
        roomId,
        unitPrice: Number(room.price),
        quantity: 1,
        bookingId: null, 
        services: {
          create: services.map((s) => ({
            serviceId: s.serviceId,
            quantity: s.quantity,
          })),
        },
      },
      include: { services: true },
    })

    return NextResponse.json({ bookingDetailId: detail.id })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
