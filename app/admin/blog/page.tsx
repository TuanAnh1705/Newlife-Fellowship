"use client";

import React, { useState, useEffect } from "react";
import { UploadCloud, Trash2, FileText, Loader2 } from "lucide-react";
import { Toaster } from "react-hot-toast"; 
import api from "@/lib/api";
import UploadDialog from "./components/UploadDialog";
import DeleteDialog from "./components/DeleteDialog";

interface BlogPost {
  id: number;
  title: string;
  createdAt: string;
}

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  // State điều khiển Dialog
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Hàm load dữ liệu
  const fetchPosts = async () => {
    try {
      const res = await api.get("/api/blog"); 
      setPosts(res.data); 
    } catch (err) {
      console.error("Lỗi tải bài viết", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div className="min-h-screen bg-white p-8">
      <Toaster position="top-right" reverseOrder={false} />

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý Blog</h1>
          <p className="text-gray-500 text-sm mt-1">Danh sách bài viết từ file Word</p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow transition-colors font-medium"
        >
          <UploadCloud size={20} /> Upload bài viết
        </button>
      </div>

      {/* DANH SÁCH BÀI VIẾT */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-2">
            <Loader2 className="animate-spin text-blue-600" size={32} />
            <p>Đang tải dữ liệu...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-gray-400">
            <FileText size={48} className="mb-3 opacity-20" />
            <p>Chưa có bài viết nào.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
              <tr>
                <th className="p-4 font-semibold border-b">Tiêu đề bài viết</th>
                <th className="p-4 font-semibold border-b">Ngày tạo</th>
                <th className="p-4 font-semibold border-b w-32 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-blue-50/50 transition-colors group">
                  <td className="p-4 font-medium text-gray-800 flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <FileText size={18} />
                    </div>
                    {post.title}
                  </td>
                  <td className="p-4 text-sm text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => setDeleteId(post.id)} 
                      className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-all"
                      title="Xóa bài viết"
                    >
                      <Trash2 size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {/* Dialog Upload */}
      <UploadDialog 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onSuccess={fetchPosts} 
      />

      {/* Dialog Delete */}
      <DeleteDialog 
        isOpen={!!deleteId} 
        postId={deleteId}
        onClose={() => setDeleteId(null)} 
        onSuccess={fetchPosts} 
      />
    </div>
  );
}