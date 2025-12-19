import { prisma } from "@/lib/database";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const promotions = await prisma.promotion.findMany({
      orderBy: { id: "desc" },
    })

    return NextResponse.json(promotions)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ error: "Error fetching promotions" }, { status: 500 })
  }
}


export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { description, discount, startDate, endDate } = body

    const promotion = await prisma.promotion.create({
      data: {
        description,
        discount,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    })

    return NextResponse.json(
      { success: true, data: promotion },
      { status: 201 }
    )
  } catch (error) {
    console.error("Create promotion error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

