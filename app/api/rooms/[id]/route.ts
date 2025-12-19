import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

/**
 * GET /api/rooms/:id
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json({ error: "Invalid room ID" }, { status: 400 })
    }

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        hotel: true,
        amenities: {
          include: { amenity: true },
        },
        promotionsApplied: {
          include: { promotion: true },
        },
      },
    })

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const price = Number(room.price)
    const discount = Number(
      room.promotionsApplied?.[0]?.promotion?.discount ?? 0
    )
    const finalPrice = price * (1 - discount / 100)

    return NextResponse.json({
      ...room,
      imageUrls: room.imageUrls ? JSON.parse(room.imageUrls) : [],
      hotel: room.hotel
        ? {
            ...room.hotel,
            imageUrls: room.hotel.imageUrls
              ? JSON.parse(room.hotel.imageUrls)
              : [],
          }
        : null,
      finalPrice,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Failed to fetch room" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/rooms/:id
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json({ error: "Invalid room ID" }, { status: 400 })
    }

    const body = await req.json()
    const { hotelId, roomType, price, imageUrls, availability } = body

    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!existingRoom) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    const updatedRoom = await prisma.room.update({
      where: { id: roomId },
      data: {
        ...(hotelId !== undefined && { hotelId: Number(hotelId) }),
        ...(roomType !== undefined && { roomType }),
        ...(price !== undefined && { price: Number(price) }),
        ...(imageUrls !== undefined && {
          imageUrls: JSON.stringify(imageUrls),
        }),
        ...(availability !== undefined && { availability }),
      },
      include: {
        hotel: true,
        amenities: {
          include: { amenity: true },
        },
      },
    })

    return NextResponse.json({
      ...updatedRoom,
      imageUrls: updatedRoom.imageUrls
        ? JSON.parse(updatedRoom.imageUrls)
        : [],
      hotel: updatedRoom.hotel
        ? {
            ...updatedRoom.hotel,
            imageUrls: updatedRoom.hotel.imageUrls
              ? JSON.parse(updatedRoom.hotel.imageUrls)
              : [],
          }
        : null,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Failed to update room" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/rooms/:id
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const roomId = Number(id)

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return NextResponse.json({ error: "Invalid room ID" }, { status: 400 })
    }

    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!existingRoom) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    await prisma.$transaction([
      prisma.roomAmenitiesLink.deleteMany({ where: { roomId } }),
      prisma.promotionApplied.deleteMany({ where: { roomId } }),
      prisma.room.delete({ where: { id: roomId } }),
    ])

    return NextResponse.json({ message: "Room deleted successfully" })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: "Failed to delete room" },
      { status: 500 }
    )
  }
}
