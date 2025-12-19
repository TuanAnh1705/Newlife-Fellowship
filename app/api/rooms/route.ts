/* eslint-disable @typescript-eslint/no-unused-vars */
import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const roomType = searchParams.get("roomtype") || ""
  try {
    const rooms = await prisma.room.findMany({
      include: {
        hotel: true,
        amenities: {
          include: {
            amenity: true,
          },
        },
        promotionsApplied: {
          include: {
            promotion: true,
          }
        }
      },
    })

    const countRooms = await prisma.room.count({
      where: {
        roomType: roomType
      }
    })

    const roomsWithPrices = rooms.map((room) => {
      const originalPrice = Number(room.price);

      const appliedPromotion = room.promotionsApplied?.[0];

      const discount = appliedPromotion?.promotion?.discount
        ? Number(appliedPromotion.promotion.discount)
        : null;

      const discountedPrice = discount
        ? Number((originalPrice * (100 - discount) / 100).toFixed(2))
        : null;

      return {
        ...room,
        originalPrice,
        discountedPrice,

        imageUrls: room.imageUrls ? JSON.parse(room.imageUrls) : [],
        hotel: room.hotel
          ? {
            ...room.hotel,
            imageUrls: room.hotel.imageUrls
              ? JSON.parse(room.hotel.imageUrls)
              : [],
          }
          : null,
      };
    });

    return NextResponse.json({
      rooms: roomsWithPrices,
      countRooms,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch rooms" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { hotelId, roomType, price, imageUrls } = body

    const room = await prisma.room.create({
      data: {
        roomType,
        price: Number.parseFloat(price),
        availability: true,
        imageUrls: imageUrls ? JSON.stringify(imageUrls) : null,
        hotel: {
          connect: {
            id: Number(hotelId),
          },
        },
      },
      include: {
        hotel: true,
        amenities: {
          include: {
            amenity: true,
          },
        },
      },
    })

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
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 })
  }
}
