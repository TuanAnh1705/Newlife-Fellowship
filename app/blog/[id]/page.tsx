import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Calendar, ChevronLeft, ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/footer"; 
import Navbar from "@/components/navBar";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

interface PageProps {
  params: Promise<{ id: string }>;
}

// lấy dữ liệu chi tiết bài viết
async function getPost(id: string) {
  const post = await prisma.blogPost.findUnique({
    where: { id: Number(id) },
    // Cần lấy content để hiển thị
    select: {
      id: true,
      title: true,
      imageUrl: true, 
      createdAt: true,
      content: true,
    },
  });
  return post;
}

async function getRelatedPosts(currentId: number) {
  const relatedPosts = await prisma.blogPost.findMany({
    where: { id: { not: currentId } },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: {
      id: true,
      title: true,
      imageUrl: true,
      createdAt: true,
      content: true, 
    },
  });
  return relatedPosts;
}

// Hàm cắt nội dung
const truncateContent = (content: string, limit: number = 100) => {
  if (!content) return "";
  const plainText = content.replace(/<[^>]*>?/gm, '');
  return plainText.length > limit ? plainText.substring(0, limit) + "..." : plainText;
};


export default async function BlogDetailPage({ params }: PageProps) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) {
    notFound();
  }


  const postIdNumber = Number(id);
  const relatedPosts = await getRelatedPosts(postIdNumber);


  // URL ảnh bìa 
  const headerImageUrl = post.imageUrl || "/placeholder.svg";


  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />

      {/* Header Section */}
      <header className="relative h-112.5 md:h-150 overflow-hidden">
        {/* Ảnh Header */}
        <Image
          src={headerImageUrl}
          alt={post.title}
          fill
          priority
          className="object-cover"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60"></div>

        {/* Metadata và Tiêu đề */}
        <div className="absolute inset-0 mt-10 flex flex-col justify-center items-center text-white p-4 z-10 max-w-4xl mx-auto text-center">

          <h1 className="text-3xl md:text-7xl font-extrabold leading-tight drop-shadow-md">
            {post.title}
          </h1>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 text-gray-300 text-sm font-medium mt-4 drop-shadow-sm">
            <Calendar size={16} />
            {format(post.createdAt, "EEEE, dd MMMM yyyy", { locale: vi })}
          </div>
        </div>
      </header>

      {/* Nội dung bài viết */}
      <article className="max-w-7xl mx-auto px-4 py-16">
        <div className="mb-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-black hover:text-blue-400 transition-colors font-medium mb-4"
          >
            <ChevronLeft size={18} /> Quay lại danh sách
          </Link>
        </div>
        <div
          className="word-content text-justify"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

      </article>

      {/* Related Posts Section */}
      {relatedPosts.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-12 border-t border-gray-200">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Các Bài Viết Liên Quan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedPosts.map((relatedPost) => (
              <Link
                key={relatedPost.id}
                href={`/blog/${relatedPost.id}`}
                className="group bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
              >
                {/* Thumbnail */}
                <div className="h-40 bg-gray-200 relative overflow-hidden shrink-0">
                  {relatedPost.imageUrl ? (
                    <Image
                      src={relatedPost.imageUrl}
                      alt={relatedPost.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                      <FileText className="text-blue-200 w-16 h-16" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {relatedPost.title}
                  </h3>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {truncateContent(relatedPost.content)}
                  </p>

                  <div className="mt-auto pt-2 flex items-center text-blue-600 font-semibold text-sm">
                    Đọc tiếp{" "}
                    <ArrowRight
                      size={16}
                      className="ml-2 group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}