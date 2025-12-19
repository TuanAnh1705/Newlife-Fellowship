/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useState } from "react"
import { Label } from "@/components/ui/label"
import { UploadButton } from "@uploadthing/react"
import { Upload, X, ImageIcon } from "lucide-react"
import toast from "react-hot-toast"

interface ImageUploadProps {
  value?: string[]
  onChange: (urls: string[]) => void
  onRemove: (url: string) => void
  label?: string
  required?: boolean
  className?: string
  multiple?: boolean
}

export default function ImageUpload({
  value = [],
  onChange,
  onRemove,
  label = "Upload Image",
  required = false,
  className = "",
  multiple = false,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)

  // Kiểm tra xem có thể upload thêm không
  const canUploadMore = multiple || value.length === 0

  return (
    <div className={`space-y-4 ${className}`}>
      {label && (
        <Label className="text-sm font-medium text-slate-700 flex items-center space-x-1">
          <ImageIcon className="h-4 w-4" />
          <span>
            {label} {required && "*"}
          </span>
        </Label>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* Danh sách ảnh đã upload */}
        {value.map((url) => (
          <div
            key={url}
            className="relative border-2 border-dashed border-slate-300 rounded-lg w-full h-40 overflow-hidden flex items-center justify-center bg-slate-50/50 group"
          >
            <img
              src={url}
              alt="Uploaded image"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(url)}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {/* Upload button - chỉ hiển thị nếu canUploadMore */}
        {canUploadMore && (
          <div className="relative border-2 border-dashed border-slate-300 rounded-lg w-full h-40 bg-slate-50/50 flex items-center justify-center hover:border-slate-400 hover:bg-slate-100/50 transition-all">
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 text-center pointer-events-none">
              <Upload className={`h-8 w-8 ${uploading ? 'text-blue-500 animate-pulse' : 'text-slate-400'}`} />
              <p className="text-sm font-medium text-slate-600">
                {uploading ? "Đang upload..." : "Chọn ảnh"}
              </p>
              <p className="text-xs text-slate-400">PNG, JPG, GIF tối đa 4MB</p>
            </div>

            <UploadButton
              endpoint="imageUploader"
              onClientUploadComplete={(res) => {
                if (res?.[0]) {
                  // Dùng type assertion để access ufsUrl
                  const file = res[0] as any
                  const uploadedUrl = file.ufsUrl || file.url || res[0].url
                  const newValue = multiple ? [...value, uploadedUrl] : [uploadedUrl]
                  onChange(newValue)
                  toast.dismiss()
                  toast.success("Upload thành công!")
                }
                setUploading(false)
              }}
              onUploadError={(error: Error) => {
                console.error("Upload error:", error)
                toast.dismiss()
                toast.error(`Lỗi khi upload: ${error.message}`)
                setUploading(false)
              }}
              onUploadBegin={() => {
                setUploading(true)
                toast.loading("Đang upload ảnh...")
              }}
              appearance={{
                button: "absolute inset-0 w-full h-full opacity-0 cursor-pointer",
                allowedContent: "hidden",
                container: "absolute inset-0 w-full h-full",
              }}
            />
          </div>
        )}
      </div>

      {/* Thông tin số lượng ảnh đã upload */}
      {value.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Đã upload: {value.length} ảnh</span>
          {!multiple && value.length > 0 && (
            <span className="text-amber-600">Chỉ được upload 1 ảnh</span>
          )}
        </div>
      )}

      {/* Loading indicator */}
      {uploading && (
        <div className="flex items-center justify-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-md animate-pulse">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <span className="text-sm text-blue-700 font-medium">
            Đang upload ảnh...
          </span>
        </div>
      )}
    </div>
  )
}