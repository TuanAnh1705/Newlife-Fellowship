import { type NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@/generated/prisma"

const prisma = new PrismaClient()

type Params = Promise<{ id: string }>

/* ======================
   Helper
   ====================== */
function parseHotelId(id: string): number {
  const hotelId = Number(id)
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    throw new Error("Invalid hotel ID")
  }
  return hotelId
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
    const hotelId = parseHotelId(id)

    const hotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
      include: {
        rooms: {
          include: {
            promotionsApplied: {
              include: { promotion: true },
            },
          },
        },
        reviews: true,
        amenities: {
          include: {
            amenity: true,
          },
        },
      },
    })

    if (!hotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 })
    }

    const formattedHotel = {
      ...hotel,
      amenities: hotel.amenities
        .filter((link) => link.amenity)
        .map((link) => ({
          id: link.amenity!.id,
          name: link.amenity!.amenityName,
          description: link.amenity!.description,
          icon: link.amenity!.icon,
        })),
      rooms: hotel.rooms.map((room) => {
        const discount =
          room.promotionsApplied?.[0]?.promotion?.discount
            ? Number(room.promotionsApplied[0].promotion.discount)
            : 0

        const price = Number(room.price)
        const finalPrice = Math.round(price * (1 - discount / 100))

        return { ...room, finalPrice }
      }),
    }

    return NextResponse.json(formattedHotel)
  } catch (error) {
    console.error("Error fetching hotel:", error)
    return NextResponse.json(
      { error: "Failed to fetch hotel" },
      { status: 500 }
    )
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
    const hotelId = parseHotelId(id)

    const body = await request.json()
    // Thêm description
    const { name, address, city, rating, imageUrls, description } = body

    const existingHotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    })

    if (!existingHotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 })
    }

    const hotel = await prisma.hotel.update({
      where: { id: hotelId },
      data: {
        name: name ?? existingHotel.name,
        address: address ?? existingHotel.address,
        city: city ?? existingHotel.city,
        description: description ?? existingHotel.description, // Cập nhật description
        rating:
          rating !== undefined
            ? Number.parseFloat(rating)
            : existingHotel.rating,
        imageUrls:
          imageUrls !== undefined
            ? JSON.stringify(imageUrls)
            : existingHotel.imageUrls,
      },
    })

    return NextResponse.json({
      ...hotel,
      imageUrls: hotel.imageUrls ? JSON.parse(hotel.imageUrls) : [],
    })
  } catch (error) {
    console.error("Error updating hotel:", error)
    return NextResponse.json(
      { error: "Failed to update hotel" },
      { status: 500 }
    )
  }
}

/* ======================
   DELETE
   ====================== */
export async function DELETE(
  _: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const hotelId = parseHotelId(id)

    const existingHotel = await prisma.hotel.findUnique({
      where: { id: hotelId },
    })

    if (!existingHotel) {
      return NextResponse.json({ error: "Hotel not found" }, { status: 404 })
    }

    const relatedRooms = await prisma.room.count({
      where: { hotelId },
    })

    if (relatedRooms > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete hotel with existing rooms. Please delete all rooms first.",
        },
        { status: 400 }
      )
    }

    await prisma.hotelAmenitiesLink.deleteMany({
      where: { hotelId },
    })

    await prisma.hotel.delete({
      where: { id: hotelId },
    })

    return NextResponse.json({ message: "Hotel deleted successfully" })
  } catch (error) {
    console.error("Error deleting hotel:", error)
    return NextResponse.json(
      { error: "Failed to delete hotel" },
      { status: 500 }
    )
  }
}