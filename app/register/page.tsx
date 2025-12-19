"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AuthLayout } from "@/components/auth-layout"
import { FormField } from "@/components/form-field"
import toast from "react-hot-toast"
import api from "@/lib/api"

export default function RegisterPage() {
    const router = useRouter()
    const [form, setForm] = useState({ email: "", password: "", name: "", confirmPassword: "" })
    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState<{ [key: string]: string }>({})

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setForm({ ...form, [name]: value })
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors({ ...errors, [name]: "" })
        }
    }

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {}

        if (!form.name) {
            newErrors.name = "Họ tên là bắt buộc"
        } else if (form.name.length < 2) {
            newErrors.name = "Họ tên phải có ít nhất 2 ký tự"
        }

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

        if (!form.confirmPassword) {
            newErrors.confirmPassword = "Xác nhận mật khẩu là bắt buộc"
        } else if (form.password !== form.confirmPassword) {
            newErrors.confirmPassword = "Mật khẩu xác nhận không khớp"
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setLoading(true)

        try {
            const { data } = await api.post("/api/auth/register", {
                name: form.name,
                email: form.email,
                password: form.password,
            })

            toast.success(data.message || "Đăng ký thành công! 🎉")

            // Redirect to login with success message
            setTimeout(() => {
                router.push("/login")
            }, 1500)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            console.error(err)
            const errorMessage = err.response?.data?.error || "Đăng ký thất bại"
            toast.error(errorMessage)

            // Set specific field errors if available
            if (err.response?.data?.field) {
                setErrors({ [err.response.data.field]: errorMessage })
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout title="Tạo tài khoản mới" subtitle="Tham gia cộng đồng và khám phá những trải nghiệm tuyệt vời">
            <form onSubmit={handleSubmit} className="space-y-6">
                <FormField
                    label="Họ và tên"
                    name="name"
                    placeholder="Nhập họ và tên đầy đủ"
                    value={form.name}
                    onChange={handleChange}
                    error={errors.name}
                    required
                />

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
                    placeholder="Tạo mật khẩu mạnh (tối thiểu 6 ký tự)"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                    required
                />

                <FormField
                    label="Xác nhận mật khẩu"
                    name="confirmPassword"
                    type="password"
                    placeholder="Nhập lại mật khẩu để xác nhận"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    error={errors.confirmPassword}
                    required
                />

                <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg border border-border/50">
                    <input
                        type="checkbox"
                        id="terms"
                        className="mt-1 w-4 h-4 rounded border-2 border-border text-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        required
                    />
                    <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed">
                        Tôi đồng ý với{" "}
                        <Link
                            href="/terms"
                            className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
                        >
                            Điều khoản dịch vụ
                        </Link>{" "}
                        và{" "}
                        <Link
                            href="/privacy"
                            className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline"
                        >
                            Chính sách bảo mật
                        </Link>{" "}
                        của chúng tôi
                    </label>
                </div>

                <Button
                    type="submit"
                    className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                    disabled={loading}
                >
                    {loading ? (
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            <span>Đang tạo tài khoản...</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                />
                            </svg>
                            Tạo tài khoản
                        </div>
                    )}
                </Button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-card text-muted-foreground">Hoặc đăng ký với</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Button
                        variant="outline"
                        className="h-12 border-2 hover:bg-muted/50 transition-all duration-200 bg-transparent"
                    >
                        <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                            <path
                                fill="currentColor"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="currentColor"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="currentColor"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                                fill="currentColor"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>
                        Google
                    </Button>
                    <Button
                        variant="outline"
                        className="h-12 border-2 hover:bg-muted/50 transition-all duration-200 bg-transparent"
                    >
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                        Facebook
                    </Button>
                </div>

                <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                        Đã có tài khoản?{" "}
                        <Link
                            href="/login"
                            className="text-primary hover:text-primary/80 font-semibold transition-colors hover:underline"
                        >
                            Đăng nhập ngay
                        </Link>
                    </p>
                </div>
            </form>
        </AuthLayout>
    )
}
