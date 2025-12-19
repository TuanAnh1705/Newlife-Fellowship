import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

/* ======================
   Helper
   ====================== */
function parseAmenityId(id: string): number {
  const amenityId = Number(id)
  if (!Number.isInteger(amenityId) || amenityId <= 0) {
    throw new Error("Invalid amenity ID")
  }
  return amenityId
}

/* ======================
   GET
   ====================== */
export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const amenity = await prisma.hotelAmenity.findUnique({
      where: { id: amenityId },
      select: {
        id: true,
        amenityName: true,
        description: true,
        icon: true,
        hotels: {
          include: {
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
    })

    if (!amenity) {
      return NextResponse.json(
        { success: false, error: "Amenity not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: amenity })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch amenity"

    const status = message === "Invalid amenity ID" ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/* ======================
   PUT
   ====================== */
export async function PUT(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const { amenityName, description, icon } = await request.json()

    const updated = await prisma.hotelAmenity.update({
      where: { id: amenityId },
      data: { amenityName, description, icon },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update amenity"

    const status = message === "Invalid amenity ID" ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/* ======================
   DELETE
   ====================== */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    await prisma.$transaction([
      prisma.hotelAmenitiesLink.deleteMany({
        where: { amenityId },
      }),
      prisma.hotelAmenity.delete({
        where: { id: amenityId },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: "Amenity and links deleted",
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete amenity"

    const status = message === "Invalid amenity ID" ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}

/* ======================
   PATCH (link / unlink)
   ====================== */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const amenityId = parseAmenityId(id)

    const { hotelId, action } = await request.json()

    if (!Number.isInteger(hotelId) || hotelId <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid hotelId" },
        { status: 400 }
      )
    }

    if (!["link", "unlink"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Invalid action" },
        { status: 400 }
      )
    }

    if (action === "link") {
      const exists = await prisma.hotelAmenitiesLink.findFirst({
        where: { amenityId, hotelId },
      })

      if (exists) {
        return NextResponse.json({
          success: true,
          message: "Link already exists",
          data: exists,
        })
      }

      const link = await prisma.hotelAmenitiesLink.create({
        data: { amenityId, hotelId },
      })

      return NextResponse.json({ success: true, data: link })
    }

    await prisma.hotelAmenitiesLink.deleteMany({
      where: { amenityId, hotelId },
    })

    return NextResponse.json({
      success: true,
      message: "Link removed",
    })
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to process link/unlink"

    const status = message === "Invalid amenity ID" ? 400 : 500
    return NextResponse.json({ success: false, error: message }, { status })
  }
}
