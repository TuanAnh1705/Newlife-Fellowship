import React, { Suspense } from "react"
import Navbar from "@/components/navBar"
import { BlogSlider } from "./components/BlogSlider"
import { SearchBar } from "./components/SearchBar"
import { BlogList } from "./components/BlogList"
import { LatestPost } from "./components/LatestPost"
import { prisma } from "@/lib/prisma"
import Footer from "@/components/footer"

interface BlogPageProps {
  searchParams: Promise<{
    q?: string
  }>
}

async function getPostsData() {
  const latestPost = await prisma.blogPost.findFirst({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      imageUrl: true,
      createdAt: true,
      content: true,
    },
  })

  return {
    latestPostData: latestPost,
    latestPostId: latestPost?.id,
  }
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { q } = await searchParams
  const searchTerm = q ?? ""

  const { latestPostData, latestPostId } = await getPostsData()

  // Chỉ hiển thị LatestPost khi KHÔNG search
  const showLatestPost = !searchTerm && latestPostData

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <Navbar />
      </div>

      {/* Hero */}
      <div className="relative h-100 md:h-190 overflow-hidden">
        <BlogSlider />
        <div className="absolute inset-0 flex flex-col justify-center text-white p-4 z-20 max-w-7xl mx-auto">
          <div className="max-w-6xl ml-4 md:ml-0">
            <h1 className="text-4xl md:text-7xl font-bold italic mb-4 tracking-tight drop-shadow-lg text-left">
              Cẩm nang du lịch & Kinh nghiệm đặt phòng
            </h1>
          </div>
        </div>
      </div>

      {/* Search */}
      <SearchBar />

      {/* Latest Post */}
      {showLatestPost && (
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-4 text-center py-10">
              Đang tải bài viết mới nhất...
            </div>
          }
        >
          <LatestPost post={latestPostData} />
        </Suspense>
      )}

      {/* Blog List */}
      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto p-4 text-center py-20">
            Đang tải các bài viết gần đây...
          </div>
        }
      >
        <BlogList
          searchTerm={searchTerm}
          excludeId={showLatestPost ? latestPostId : undefined}
        />
      </Suspense>

      <Footer />
    </div>
  )
}
