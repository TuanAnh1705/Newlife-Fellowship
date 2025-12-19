import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type Params = Promise<{ id: string }>

/* ======================
   Helper: parse policyId
   ====================== */
function parsePolicyId(id: string): number {
  const policyId = Number(id)

  if (!Number.isInteger(policyId) || policyId <= 0) {
    throw new Error("Invalid policy ID")
  }

  return policyId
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
    const policyId = parsePolicyId(id)

    const policy = await prisma.hotelPolicy.findUnique({
      where: { id: policyId },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
      },
    })

    if (!policy) {
      return NextResponse.json(
        { error: "Policy not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(policy)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch policy"

    const status = message === "Invalid policy ID" ? 400 : 500
    return NextResponse.json({ error: message }, { status })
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
    const policyId = parsePolicyId(id)

    const { policyDescription } = await req.json()

    if (!policyDescription) {
      return NextResponse.json(
        { error: "policyDescription is required" },
        { status: 400 }
      )
    }

    const updated = await prisma.hotelPolicy.update({
      where: { id: policyId },
      data: { policyDescription },
    })

    return NextResponse.json(updated)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update policy"

    const status = message === "Invalid policy ID" ? 400 : 500
    return NextResponse.json({ error: message }, { status })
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
    const policyId = parsePolicyId(id)

    await prisma.hotelPolicy.delete({
      where: { id: policyId },
    })

    return NextResponse.json(
      { message: "Xoá thành công" },
      { status: 200 }
    )
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete policy"

    const status = message === "Invalid policy ID" ? 400 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
