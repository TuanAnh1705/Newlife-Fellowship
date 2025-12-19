"use client"

import { useState } from "react"
import { X, UploadCloud, FileText, Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { UploadButton } from "@uploadthing/react"

interface UploadDialogProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function UploadDialog({
  isOpen,
  onClose,
  onSuccess,
}: UploadDialogProps) {
  const [docFile, setDocFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const handleClose = () => {
    setDocFile(null)
    setImageUrl(null)
    onClose()
  }

  const handleSubmit = async () => {
    if (!docFile) {
      toast.error("Vui lòng chọn file Word (.docx)")
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", docFile)

      if (imageUrl) {
        formData.append("imageUrl", imageUrl)
      }

      await api.post("/api/blog", formData)

      toast.success("Đăng bài viết thành công!")
      handleClose()
      onSuccess()
    } catch (error) {
      console.error(error)
      toast.error("Lỗi khi đăng bài viết")
    } finally {
      setIsUploading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Đăng bài viết mới</h3>
          <button onClick={handleClose}>
            <X />
          </button>
        </div>

        <div className="space-y-6">

          {/* Upload ảnh bằng UploadThing */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Ảnh bìa (UploadThing)
            </label>

            {imageUrl ? (
              <div className="relative">
                <img
                  src={imageUrl}
                  className="w-full h-40 object-cover rounded-lg"
                  alt="Cover"
                />
                <button
                  onClick={() => setImageUrl(null)}
                  className="absolute top-2 right-2 bg-white rounded-full p-1 shadow"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <UploadButton
                endpoint="imageUploader"  
                appearance={{
                  button:
                    "w-full h-12 rounded-lg bg-blue-600 text-white font-medium " +
                    "hover:bg-blue-700 transition-all flex items-center justify-center",
                  allowedContent:
                    "text-xs text-gray-500 mt-2 text-center",
                }}
                onClientUploadComplete={(res) => {
                  if (res?.[0]?.url) {
                    setImageUrl(res[0].url)
                    toast.success("Upload ảnh thành công")
                  }
                }}
                onUploadError={(err) => {
                  toast.error(err.message)
                }}
              />
            )}
          </div>

          {/* Upload file Word */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Nội dung bài viết (.docx)
            </label>

            <label className="block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50">
              <input
                type="file"
                accept=".docx"
                className="hidden"
                onChange={(e) =>
                  setDocFile(e.target.files?.[0] || null)
                }
              />

              {docFile ? (
                <div className="flex flex-col items-center gap-2">
                  <FileText size={32} />
                  <span className="text-sm">{docFile.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-500">
                  <UploadCloud size={32} />
                  <span>Click chọn file Word</span>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={handleClose}
            className="px-4 py-2 border rounded-lg"
          >
            Hủy
          </button>

          <button
            onClick={handleSubmit}
            disabled={!docFile || isUploading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Đăng bài"
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
