import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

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
    // 1️⃣ Await params (bắt buộc Next 15)
    const { id } = await params
    const hotelId = parseHotelId(id)

    console.log("Fetching rooms for hotel:", hotelId)

    // 2️⃣ Query rooms
    const rooms = await prisma.room.findMany({
      where: { hotelId },
      select: {
        id: true,
        roomType: true,
        price: true,
        availability: true,
        imageUrls: true,
      },
      orderBy: { id: "asc" },
    })

    console.log(`Found ${rooms.length} rooms for hotel ${hotelId}`)

    // 3️⃣ Response
    return NextResponse.json(rooms)
  } catch (error) {
    console.error("Error fetching hotel rooms:", error)

    return NextResponse.json(
      { error: "Failed to fetch hotel rooms" },
      { status: 500 }
    )
  }
}
