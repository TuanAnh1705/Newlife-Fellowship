/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

/**
 * GET /api/services/:id
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const serviceId = Number(id)

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json(
        { error: "Invalid service ID" },
        { status: 400 }
      )
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    })

    if (!service) {
      return NextResponse.json(
        { error: "Service không tồn tại" },
        { status: 404 }
      )
    }

    return NextResponse.json(service)
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi lấy service" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/services/:id
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const serviceId = Number(id)

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json(
        { error: "Invalid service ID" },
        { status: 400 }
      )
    }

    const { serviceName, price, icon } = await req.json()

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        serviceName,
        price,
        icon,
      },
    })

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    return NextResponse.json(
      { error: "Không thể cập nhật service" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/services/:id
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { id } = await params
    const serviceId = Number(id)

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json(
        { error: "Invalid service ID" },
        { status: 400 }
      )
    }

    await prisma.service.delete({
      where: { id: serviceId },
    })

    return NextResponse.json({ message: "Xoá thành công" })
  } catch (error) {
    return NextResponse.json(
      { error: "Không thể xoá service" },
      { status: 500 }
    )
  }
}
