/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import type React from "react"
import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { AuthLayout } from "../../components/auth-layout"
import { FormField } from "../../components/form-field"

// Component chứa logic login với useSearchParams
function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const from = searchParams.get("from") || "/"
  
  const [form, setForm] = useState({ email: "", password: "" })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" })
    }
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!form.email) {
      newErrors.email = "Email là bắt buộc"
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Email không hợp lệ"
    }

    if (!form.password) {
      newErrors.password = "Mật khẩu là bắt buộc"
    } else if (form.password.length < 6) {
      newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)

    try {
      console.log("Attempting login...")
      const { data } = await api.post("/api/auth/login", form)
      console.log("Login successful:", data)

      toast.success("Đăng nhập thành công!")

      // Wait a bit for cookies to be set
      await new Promise(resolve => setTimeout(resolve, 500))

      // Redirect
      console.log("Redirecting to:", from)
      if (data.user.role === "ADMIN") {
        router.push("/admin")
      } else {
        router.push(from)
      }
      
      // Force refresh to update auth state
      router.refresh()
      
    } catch (err: any) {
      console.error("Login error:", err)
      const errorMessage = err.response?.data?.error || "Đăng nhập thất bại"
      toast.error(errorMessage)

      if (err.response?.data?.field) {
        setErrors({ [err.response.data.field]: errorMessage })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Chào mừng trở lại" subtitle="Đăng nhập vào tài khoản của bạn để tiếp tục hành trình">
      <form onSubmit={handleSubmit} className="space-y-6">
        <FormField
          label="Email"
          name="email"
          type="email"
          placeholder="Nhập địa chỉ email của bạn"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
        />

        <FormField
          label="Mật khẩu"
          name="password"
          type="password"
          placeholder="Nhập mật khẩu của bạn"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-2 border-border text-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              Ghi nhớ đăng nhập
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="text-sm text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              <span>Đang xử lý...</span>
            </div>
          ) : (
            "Đăng nhập"
          )}
        </Button>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="text-primary hover:text-primary/80 font-semibold transition-colors hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}

// Component chính wrap trong Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={
      <AuthLayout title="Chào mừng trở lại" subtitle="Đăng nhập vào tài khoản của bạn để tiếp tục hành trình">
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      </AuthLayout>
    }>
      <LoginForm />
    </Suspense>
  )
}