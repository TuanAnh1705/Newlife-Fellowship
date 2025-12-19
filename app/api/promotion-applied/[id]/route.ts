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
    const promotionAppliedId = parseId(id)

    const data = await prisma.promotionApplied.findUnique({
      where: { id: promotionAppliedId },
      include: {
        promotion: true,
        room: true,
      },
    })

    if (!data) {
      return NextResponse.json(
        { error: "Không tìm thấy bản ghi" },
        { status: 404 }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi lấy chi tiết" },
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
    const promotionAppliedId = parseId(id)

    const body = await req.json()
    const { promotionId, roomId } = body

    if (!promotionId || !roomId) {
      return NextResponse.json(
        { error: "Thiếu promotionId hoặc roomId" },
        { status: 400 }
      )
    }

    const updated = await prisma.promotionApplied.update({
      where: { id: promotionAppliedId },
      data: {
        promotionId: Number(promotionId),
        roomId: Number(roomId),
      },
      include: {
        promotion: true,
        room: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi cập nhật" },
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
    const promotionAppliedId = parseId(id)

    await prisma.promotionApplied.delete({
      where: { id: promotionAppliedId },
    })

    return NextResponse.json({ message: "Đã xoá thành công" })
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi xoá" },
      { status: 500 }
    )
  }
}
