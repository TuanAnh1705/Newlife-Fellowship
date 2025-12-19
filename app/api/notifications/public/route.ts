/* eslint-disable @typescript-eslint/no-unused-vars */
import { prisma } from "@/lib/database"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const twentyFourHoursAgo = new Date(new Date().getTime() - 24 * 60 * 60 * 1000);

    const notifications = await prisma.systemNotification.findMany({
      where: {
        userId: null, 
        notificationDate: {
            gte: twentyFourHoursAgo
        }
      },
      orderBy: {
        notificationDate: 'desc'
      },
      take: 5
    })

    return NextResponse.json(notifications)
  } catch (error) {
    return NextResponse.json({ error: "Lỗi lấy thông báo" }, { status: 500 })
  }
}