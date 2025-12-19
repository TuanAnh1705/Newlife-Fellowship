/* eslint-disable @typescript-eslint/no-unused-vars */
import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"

type Params = Promise<{ id: string }>

function parseId(id: string): number {
  const parsed = Number(id)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid ID")
  }
  return parsed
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
    const promotionId = parseId(id)

    const promotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
      include: {
        rooms: {
          include: {
            room: true,
          },
        },
      },
    })

    if (!promotion) {
      return NextResponse.json(
        { error: "not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(promotion)
  } catch (error) {
    return NextResponse.json(
      { error: "failed to fetch" },
      { status: 500 }
    )
  }
}

/* ======================
   PUT
   ====================== */
export async function PUT(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const promotionId = parseId(id)

    const body = await req.json()
    const { description, discount, startDate, endDate } = body

    const updated = await prisma.promotion.update({
      where: { id: promotionId },
      data: {
        description,
        discount,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    )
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
    const promotionId = parseId(id)

    await prisma.promotion.delete({
      where: { id: promotionId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: "Delete failed" },
      { status: 500 }
    )
  }
}
