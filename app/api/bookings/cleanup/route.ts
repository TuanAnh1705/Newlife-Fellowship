import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST() {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000)

  try {
    const toDelete = await prisma.bookingDetail.findMany({
      where: {
        bookingId: null,
        createdAt: { lt: thirtyMinutesAgo },
      },
      include: { services: true },
    })

    for (const detail of toDelete) {
      await prisma.bookingDetailService.deleteMany({ where: { bookingDetailId: detail.id } })
      await prisma.bookingDetail.delete({ where: { id: detail.id } })
    }

    return NextResponse.json({ deleted: toDelete.length })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}
