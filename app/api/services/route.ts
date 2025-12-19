/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const services = await prisma.service.findMany({
    orderBy: { id: "asc" },
  })
  return NextResponse.json(services)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { serviceName, price, icon } = body

    if (!serviceName || price == null) {
      return NextResponse.json(
        { error: "Tên dịch vụ và giá là bắt buộc" },
        { status: 400 }
      )
    }

    const service = await prisma.service.create({
      data: {
        serviceName,
        price,
        icon,
      },
    })

    return NextResponse.json(service)
  } catch (error) {
    return NextResponse.json({ error: "Lỗi tạo service" }, { status: 500 })
  }
}
