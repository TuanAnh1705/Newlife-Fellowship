import { prisma } from "@/lib/database";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const policies = await prisma.hotelPolicy.findMany({
            include:{
                hotel:{
                    select:{id: true, name: true, address: true}
                }
            }
        })

        return NextResponse.json(policies)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
        return NextResponse.json({error: "Failed to fetch hotel policy"},{status: 500})
    }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { hotelId, policyDescription } = body

    const newPolicy = await prisma.hotelPolicy.create({
      data: { hotelId, policyDescription }
    })

    return NextResponse.json(newPolicy, { status: 201 })
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json({ error: "Failed to create hotel policy" }, { status: 500 })
  }
}