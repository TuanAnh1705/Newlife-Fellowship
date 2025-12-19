/* eslint-disable @typescript-eslint/no-explicit-any */
import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * Validate & parse amenity id
 */
function parseAmenityId(id: string): number {
  const amenityId = Number(id)
  if (!Number.isInteger(amenityId) || amenityId <= 0) {
    throw new Error("Invalid amenity ID")
  }
  return amenityId
}

type Params = Promise<{ id: string }>

/**
 * GET /api/room-amenities/:id
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const amenity = await prisma.roomAmenity.findUnique({
      where: { id: amenityId },
      select: {
        id: true,
        amenityName: true,
        description: true,
        icon: true,
        rooms: {
          select: {
            room: {
              select: {
                id: true,
                roomType: true,
                price: true,
                hotel: {
                  select: {
                    id: true,
                    name: true,
                    city: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!amenity) {
      return NextResponse.json(
        { success: false, error: "Room amenity not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: amenity })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch amenity"
    const status = message.includes("Invalid") ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/**
 * PUT /api/room-amenities/:id
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const { amenityName, description, icon } = await req.json()

    if (!amenityName) {
      return NextResponse.json(
        { success: false, error: "Amenity name is required" },
        { status: 400 }
      )
    }

    const updated = await prisma.roomAmenity.update({
      where: { id: amenityId },
      data: { amenityName, description, icon },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error: any) {
    const message = error.message || "Failed to update amenity"

    if (message.includes("Record to update not found")) {
      return NextResponse.json(
        { success: false, error: "Room amenity not found" },
        { status: 404 }
      )
    }

    const status = message.includes("Invalid") ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/**
 * DELETE /api/room-amenities/:id
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    await prisma.$transaction([
      prisma.roomAmenitiesLink.deleteMany({ where: { amenityId } }),
      prisma.roomAmenity.delete({ where: { id: amenityId } }),
    ])

    return NextResponse.json({
      success: true,
      message: "Amenity and links deleted successfully",
    })
  } catch (error: any) {
    const message = error.message || "Failed to delete amenity"

    if (message.includes("Record to delete does not exist")) {
      return NextResponse.json(
        { success: false, error: "Room amenity not found" },
        { status: 404 }
      )
    }

    const status = message.includes("Invalid") ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/**
 * PATCH /api/room-amenities/:id
 * body: { roomId: number, action: "link" | "unlink" }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const { roomId, action } = await req.json()

    if (typeof roomId !== "number" || !["link", "unlink"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid input" },
        { status: 400 }
      )
    }

    if (action === "link") {
      const exists = await prisma.roomAmenitiesLink.findFirst({
        where: { amenityId, roomId },
      })

      if (exists) {
        return NextResponse.json(
          { success: false, error: "Link already exists" },
          { status: 409 }
        )
      }

      const link = await prisma.roomAmenitiesLink.create({
        data: { amenityId, roomId },
      })

      return NextResponse.json({ success: true, data: link })
    }

    await prisma.roomAmenitiesLink.deleteMany({
      where: { amenityId, roomId },
    })

    return NextResponse.json({
      success: true,
      message: "Link removed successfully",
    })
  } catch (error: any) {
    const message = error.message || "Failed to process request"
    const status = message.includes("Invalid") ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}
