import { NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/jwt"
import { prisma } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("accessToken")?.value

    console.log("/api/auth/me - Token check:", {
      hasToken: !!accessToken,
      tokenPreview: accessToken ? `${accessToken.substring(0, 20)}...` : "none"
    })

    if (!accessToken) {
      console.log("No access token")
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const decoded = verifyToken(accessToken)
    if (!decoded) {
      console.log("Invalid token")
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      )
    }

    console.log("Token verified:", { userId: decoded.userId })

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        customerId: true,
      },
    })

    if (!user) {
      console.log(" User not found:", decoded.userId)
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    console.log("User found:", { id: user.id, email: user.email })

    return NextResponse.json({ user })
  } catch (error) {
    console.error("Get current user error:", error)
    return NextResponse.json(
      { error: "Failed to get user" },
      { status: 500 }
    )
  }
}