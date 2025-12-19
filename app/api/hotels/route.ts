import { type NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@/generated/prisma"

const prisma = new PrismaClient()

const removeVietnameseTones = (str: string): string => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}

const normalizeSearchString = (str: string): string => {
  return removeVietnameseTones(str)
    .toLowerCase()
    .replace(/\s+/g, '')
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const citySearch = searchParams.get("city")
    const checkIn = searchParams.get("checkIn")
    const checkOut = searchParams.get("checkOut")

    const hotels = await prisma.hotel.findMany({
      orderBy: {
        id: "desc",
      },
      include: {
        _count: {
          select: { rooms: true },
        },
        rooms: {
          where: {
            availability: true,
          },
          select: {
            id: true,
            availability: true,
            price: true,
          }
        },
        amenities: {
          include: {
            amenity: true,
          }
        },
        reviews: {
          take: 5,
          orderBy: {
            reviewDate: "desc",
          },
        },
      },
    })

    let filteredHotels = hotels

    if (citySearch && citySearch.trim() !== "") {
      const normalizedSearchCity = normalizeSearchString(citySearch)

      console.log(`Search input: "${citySearch}" -> normalized: "${normalizedSearchCity}"`)

      filteredHotels = hotels.filter((hotel) => {
        if (!hotel.city) return false

        const normalizedHotelCity = normalizeSearchString(hotel.city)

        const isMatch = normalizedHotelCity.includes(normalizedSearchCity)

        if (isMatch) {
          console.log(`Match: DB "${hotel.city}" (${normalizedHotelCity}) matches search "${citySearch}" (${normalizedSearchCity})"`)
        }

        return isMatch
      })
    }

    if (checkIn && checkOut && filteredHotels.length > 0) {
      const checkInDate = new Date(checkIn)
      const checkOutDate = new Date(checkOut)

      const bookingsInRange = await prisma.booking.findMany({
        where: {
          OR: [
            {
              AND: [
                { checkInExpected: { lte: checkOutDate } },
                { checkOutExpected: { gte: checkInDate } },
              ]
            },
          ],
          statusId: { not: 3 },
        },
        include: {
          bookingDetails: {
            select: {
              roomId: true,
            },
          },
        },
      })

      const bookedRoomIds = new Set(
        bookingsInRange.flatMap((booking) =>
          booking.bookingDetails.map((detail) => detail.roomId)
        )
      )

      console.log(`Date range: ${checkInDate} - ${checkOutDate}`)
      console.log(`Booked rooms: ${Array.from(bookedRoomIds).join(', ')}`)

      filteredHotels = filteredHotels.filter((hotel) => {
        const hasAvailableRoom = hotel.rooms.some((room) => !bookedRoomIds.has(room.id))
        return hasAvailableRoom
      })
    }

    const formattedHotels = filteredHotels.map((hotel) => ({
      ...hotel,
      imageUrls: hotel.imageUrls ? JSON.parse(hotel.imageUrls) : [],
      availableRooms: hotel.rooms.length,
    }))

    console.log(`Found ${formattedHotels.length} hotels`)

    return NextResponse.json({
      success: true,
      hotels: formattedHotels,
      total: formattedHotels.length,
      searchParams: {
        city: citySearch,
        checkIn,
        checkOut,
      }
    })
  } catch (error) {
    console.error("Error fetching hotels:", error)
    return NextResponse.json({
      success: false,
      error: "Failed to fetch hotels"
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    // Thêm description vào destructuring
    const { name, address, city, rating, imageUrls = [], description } = body

    if (!name || !address || !city || !rating) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const hotel = await prisma.hotel.create({
      data: {
        name,
        address,
        city,
        rating: Number.parseFloat(rating),
        imageUrls: JSON.stringify(imageUrls),
        description: description || null, // Lưu description
      },
    })

    return NextResponse.json(
      {
        success: true,
        hotel: {
          ...hotel,
          imageUrls: hotel.imageUrls ? JSON.parse(hotel.imageUrls) : [],
        }
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating hotel:", error)
    return NextResponse.json({
      success: false,
      error: "Failed to create hotel"
    }, { status: 500 })
  }
}