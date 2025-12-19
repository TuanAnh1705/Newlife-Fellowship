// app/api/rooms/[id]/details/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

export async function GET(
  req: Request,
  { params }: { params: Params }
) {
  try {
    // 1️⃣ Await params (chuẩn Next 15)
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json(
        { error: "Invalid room id" },
        { status: 400 }
      )
    }

    // 2️⃣ Query room
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { hotel: true },
    })

    if (!room) {
      return NextResponse.json(
        { error: "Room not found" },
        { status: 404 }
      )
    }

    // 3️⃣ Query services
    const services = await prisma.service.findMany()

    // 4️⃣ Response
    return NextResponse.json({
      room: {
        id: room.id,
        hotelName: room.hotel?.name || "",
        roomType: room.roomType,
        unitPrice: Number(room.price),
      },
      services: services.map((s) => ({
        id: s.id,
        name: s.serviceName,
        price: Number(s.price ?? 0),
      })),
    })
  } catch (error) {
    console.error("Error fetching room details:", error)
    return NextResponse.json(
      { error: "Failed to fetch room details" },
      { status: 500 }
    )
  }
}
