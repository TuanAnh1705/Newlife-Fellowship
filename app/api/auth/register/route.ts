import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcrypt"
import { prisma } from "@/lib/database"
import { signAccessToken, signRefreshToken } from "@/lib/jwt"

export async function POST(req: NextRequest) {
    try {
        const { email, password, name } = await req.json()

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email và mật khẩu là bắt buộc" },
                { status: 400 }
            )
        }

        const existingUser = await prisma.user.findUnique({ where: { email } })
        if (existingUser) {
            return NextResponse.json(
                { error: "Email đã được sử dụng" },
                { status: 400 }
            )
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const customer = await prisma.customer.create({
            data: {
                name: name || null,
                email: email,
            },
        })

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: "USER",
                customerId: customer.id,
            },
        })

        const accessToken = signAccessToken({
            userId: user.id,
            role: user.role,
            customerId: user.customerId,
        })
        const refreshToken = signRefreshToken({
            userId: user.id,
        })

        const response = NextResponse.json(
            {
                message: "Đăng ký thành công",
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    customerId: user.customerId,
                },
            },
            { status: 201 }
        )

        response.cookies.set("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60,
            path: "/",
        })

        response.cookies.set("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        })

        return response
    } catch (error) {
        console.error("Register error:", error)
        return NextResponse.json(
            { error: "Có lỗi xảy ra khi đăng ký" },
            { status: 500 }
        )
    }
}