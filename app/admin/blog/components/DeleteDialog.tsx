"use client";

import React, { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/lib/api"; 

interface DeleteDialogProps {
  isOpen: boolean;
  postId: number | null;
  onClose: () => void;
  onSuccess: () => void; // Hàm callback để reload danh sách sau khi xóa
}

export default function DeleteDialog({ isOpen, postId, onClose, onSuccess }: DeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !postId) return null;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      // Dùng api.delete (hoặc api.post nếu backend bạn quy định vậy)
      await api.delete("/api/blog", { data: { id: postId } });
      
      toast.success("Đã xóa bài viết!");
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Không thể xóa bài viết này.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Xóa bài viết?</h3>
          <p className="text-gray-500 text-sm mb-6">
            Hành động này không thể hoàn tác. Dữ liệu sẽ bị xóa khỏi hệ thống.
          </p>
          <div className="flex gap-3 w-full">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="flex-1 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isDeleting ? <Loader2 className="animate-spin" size={18} /> : "Xóa luôn"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}