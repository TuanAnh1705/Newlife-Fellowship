import React from "react";
import Link from "next/link";
import { Calendar, ArrowRight, FileText } from "lucide-react";
import Image from "next/image";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

interface PostData {
    id: number;
    title: string;
    imageUrl: string | null;
    createdAt: Date;
    content: string;
}

interface LatestPostProps {
    post: PostData;
}

const truncateContent = (content: string, limit: number = 250) => {
    if (!content) return "";
    const plainText = content.replace(/<[^>]*>?/gm, '');
    return plainText.length > limit ? plainText.substring(0, limit) + "..." : plainText;
};


export async function LatestPost({ post }: LatestPostProps) {

    const latestPost = post;

    return (
        <div className="max-w-6xl mx-auto px-4 mt-20 mb-12 relative z-10">
            <h2 className="text-5xl font-bold text-gray-800 mb-6 border-b pb-3">Bài Viết Mới Nhất</h2>
            <Link
                href={`/blog/${latestPost.id}`}
                className="group bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col md:flex-row hover:shadow-3xl transition-shadow duration-300"
            >
                {/* Hình ảnh (Left) */}
                <div className="md:w-5/12 h-64 md:h-96 relative overflow-hidden shrink-0">
                    {latestPost.imageUrl ? (
                        <Image
                            src={latestPost.imageUrl}
                            alt={latestPost.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                    ) : (
                        <div className="w-full h-full bg-linear-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                            <FileText className="text-blue-200 w-32 h-32 absolute opacity-30" />
                        </div>
                    )}
                </div>

                {/* Nội dung (Right) */}
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-3 uppercase tracking-wider">
                            <Calendar size={16} className="text-blue-500" />
                            {format(latestPost.createdAt, "dd MMMM yyyy", { locale: vi })}
                        </div>

                        <h3 className="text-3xl font-extrabold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {latestPost.title}
                        </h3>

                        <p className="text-gray-700 leading-relaxed line-clamp-4">
                            {truncateContent(latestPost.content, 250)}
                        </p>
                    </div>

                    {/* Đọc tiếp */}
                    <div className="mt-6 pt-4 border-t border-gray-100 flex items-center text-blue-600 font-semibold text-base">
                        Đọc toàn bộ bài viết
                        <ArrowRight
                            size={18}
                            className="ml-2 group-hover:translate-x-1 transition-transform"
                        />
                    </div>
                </div>
            </Link>
        </div>
    );
}