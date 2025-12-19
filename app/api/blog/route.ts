/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import mammoth from "mammoth"

// GET: Danh sách blog
export async function GET() {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        createdAt: true,
        imageUrl: true,
      },
    })

    return NextResponse.json(posts)
  } catch (error) {
    console.error("GET /api/blog error:", error)
    return NextResponse.json({ error: "Lỗi server" }, { status: 500 })
  }
}

// POST: Upload blog
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()

    const docFile = formData.get("file") as File | null
    const imageUrl = formData.get("imageUrl") as string | null

    if (!docFile) {
      return NextResponse.json(
        { error: "Thiếu file Word (.docx)" },
        { status: 400 }
      )
    }

    // Convert docx → HTML
    const buffer = Buffer.from(await docFile.arrayBuffer())
    const result = await mammoth.convertToHtml({ buffer })

    const title = docFile.name.replace(/\.docx$/i, "")
    const content = result.value

    const post = await prisma.blogPost.create({
      data: {
        title,
        content,
        imageUrl,
      },
    })

    return NextResponse.json(post)
  } catch (error: any) {
    console.error("POST /api/blog error:", error)
    return NextResponse.json(
      { error: error.message || "Lỗi server" },
      { status: 500 }
    )
  }
}

// DELETE
export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json()
    await prisma.blogPost.delete({ where: { id: Number(id) } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Lỗi xóa bài" }, { status: 500 })
  }
}
