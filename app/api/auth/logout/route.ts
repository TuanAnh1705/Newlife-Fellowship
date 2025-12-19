import { NextResponse } from "next/server"

export async function POST() {
  try {
    const response = NextResponse.json(
      { message: "Đăng xuất thành công" },
      { status: 200 }
    )

    response.cookies.delete("accessToken")
    response.cookies.delete("refreshToken")

    return response
  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json(
      { message: "Đăng xuất thất bại" },
      { status: 500 }
    )
  }
}