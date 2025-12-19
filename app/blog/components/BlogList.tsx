/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Calendar, ArrowRight, FileText } from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import Image from "next/image";

interface BlogListProps {
  searchTerm: string;
  excludeId?: number;
}

//cắt nội dung 
const truncateContent = (content: string, limit: number = 100) => {
  if (!content) return "";
  const plainText = content.replace(/<[^>]*>?/gm, '');
  return plainText.length > limit ? plainText.substring(0, limit) + "..." : plainText;
};


export async function BlogList({ searchTerm, excludeId }: BlogListProps) {

  const whereCondition: any = {
    title: searchTerm
      ? {
        contains: searchTerm,
        mode: "insensitive" as const,
      }
      : {},
  };


  if (excludeId) {
    whereCondition.id = { not: excludeId };
  }

  const posts = await prisma.blogPost.findMany({
    where: whereCondition,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      imageUrl: true,
      createdAt: true,
      content: true, 
    },
  });


  let headerTitle = "Các bài viết gần đây";
  if (searchTerm) {
    headerTitle = `Kết quả tìm kiếm cho: "${searchTerm}"`;
  }


  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h2 className="text-5xl font-bold text-gray-800 mb-8 border-b pb-3">
        {headerTitle}
      </h2>
      {posts.length === 0 && !searchTerm ? (
        <div className="text-center text-gray-400 py-20 border border-dashed border-gray-300 rounded-lg">
          <FileText size={32} className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-xl">Chưa có bài viết nào được đăng.</p>
        </div>
      ) : posts.length === 0 && searchTerm ? (
        <div className="text-center text-gray-400 py-20 border border-dashed border-gray-300 rounded-lg">
          <FileText size={32} className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-xl">
            Không tìm thấy bài viết nào chứa từ khóa &quot;
            <span className="text-blue-600">{searchTerm}</span>&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.id}`}
              className="group bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
            >
              <div className="h-48 bg-gray-200 relative overflow-hidden">
                {post.imageUrl ? (
                  <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                    <FileText className="text-blue-200 w-24 h-24 absolute -bottom-4 -right-4 rotate-12" />
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm z-10">
                      <FileText size={24} />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium mb-3 uppercase tracking-wider">
                  <Calendar size={14} />
                  {format(post.createdAt, "dd MMMM yyyy", { locale: vi })}
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {post.title}
                </h3>

                <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                  {truncateContent(post.content)}
                </p>


                <div className="mt-auto pt-4 flex items-center text-blue-600 font-semibold text-sm">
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
      )}
    </div>
  );
}