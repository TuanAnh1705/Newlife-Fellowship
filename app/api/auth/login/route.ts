import bcrypt from "bcrypt"
import { prisma } from "@/lib/database"
import { NextRequest, NextResponse } from "next/server"
import { signAccessToken, signRefreshToken } from "@/lib/jwt"

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json()

        console.log("Login attempt for:", email)
        console.log("Environment:", process.env.NODE_ENV)

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email và mật khẩu là bắt buộc" },
                { status: 400 }
            )
        }

        const user = await prisma.user.findUnique({
            where: { email },
            include: { customer: true }
        })

        if (!user) {
            console.log("User not found:", email)
            return NextResponse.json(
                { error: "Sai email hoặc mật khẩu" },
                { status: 401 }
            )
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            console.log("Invalid password for:", email)
            return NextResponse.json(
                { error: "Sai email hoặc mật khẩu" },
                { status: 401 }
            )
        }

        const accessToken = signAccessToken({
            userId: user.id,
            role: user.role,
            customerId: user.customerId,
        })
        const refreshToken = signRefreshToken({
            userId: user.id,
        })

        console.log("Login successful for:", email)
        console.log("Setting cookies...")

        const response = NextResponse.json(
            {
                message: "Đăng nhập thành công",
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    customerId: user.customerId,
                },
            },
            { status: 200 }
        )


        //  CRITICAL: Vercel domains luôn dùng HTTPS
        const cookieOptions = {
            httpOnly: true,
            secure: true,          // BẮT BUỘC trên Vercel
            sameSite: "none" as const, // BẮT BUỘC
            path: "/",
        }


        console.log("Cookie options:", cookieOptions)

        response.cookies.set("accessToken", accessToken, {
            ...cookieOptions,
            maxAge: 60 * 60, // 1 hour
        })

        response.cookies.set("refreshToken", refreshToken, {
            ...cookieOptions,
            maxAge: 60 * 60 * 24 * 7, // 7 days
        })

        console.log("Cookies set successfully")
        console.log("Response headers:", Object.fromEntries(response.headers.entries()))

        return response
    } catch (error) {
        console.error("Login error:", error)
        return NextResponse.json(
            { error: "Có lỗi xảy ra khi đăng nhập", details: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        )
    }
}