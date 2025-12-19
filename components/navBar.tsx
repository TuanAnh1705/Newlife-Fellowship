"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { User, LogOut, UserCircle, Receipt, Bell, Menu, X, Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, useMotionValueEvent, useScroll } from "framer-motion"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import api from "@/lib/api"
import { formatDistanceToNow } from "date-fns"
import { vi } from "date-fns/locale"

interface NavbarProps {
    transparent?: boolean
}

interface UserInfo {
    id: number
    name: string | null
    email: string
    role?: string
}

interface NotificationItem {
    id: number
    message: string
    notificationDate: string
}

const navItems = [
    { label: "Trang chủ", href: "/" },
    { label: "Khách sạn", href: "/allHotel" },
    { label: "Phòng", href: "/allRoom" },
    { label: "Bài viết", href: "/blog" },
    { label: "Về chúng tôi", href: "/about" },
    { label: "Liên hệ", href: "/contact" },
]

export default function Navbar({ transparent = false }: NavbarProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [user, setUser] = useState<UserInfo | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    // --- State cho Notification ---
    const [notifications, setNotifications] = useState<NotificationItem[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    // ------------------------------

    const [hidden, setHidden] = useState(false)
    const [atTop, setAtTop] = useState(true)
    const { scrollY } = useScroll()
    const lastScrollY = useRef(0)

    useMotionValueEvent(scrollY, "change", (latest) => {
        const previous = lastScrollY.current
        if (latest > previous && latest > 150) {
            setHidden(true)
        } else {
            setHidden(false)
        }

        if (latest < 50) {
            setAtTop(true)
            setHidden(false)
        } else {
            setAtTop(false)
        }
        lastScrollY.current = latest
    })

    // 1. Fetch User
    useEffect(() => {
        api
            .get<{ user: UserInfo }>("/api/auth/me")
            .then((res) => setUser(res.data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, [])

    // 2. Logic Fetch Notification (Polling mỗi 30s)
    const fetchNotifications = async () => {
        try {
            // Gọi API lấy thông báo public
            const res = await api.get<NotificationItem[]>("/api/notifications/public")
            const newNotifs = res.data

            setNotifications(newNotifs)

            // Tính toán số lượng chưa đọc dựa trên localStorage
            const lastReadTime = localStorage.getItem("last_notification_read_time")

            if (!lastReadTime) {
                setUnreadCount(newNotifs.length)
            } else {
                const lastReadDate = new Date(lastReadTime)
                const count = newNotifs.filter(n => new Date(n.notificationDate) > lastReadDate).length
                setUnreadCount(count)
            }
        } catch (error) {
            console.error("Lỗi lấy thông báo:", error)
        }
    }

    useEffect(() => {
        fetchNotifications() // Gọi ngay lần đầu

        // Thiết lập Polling: Gọi lại mỗi 30 giây
        const intervalId = setInterval(fetchNotifications, 30000)

        return () => clearInterval(intervalId)
    }, [])

    // 3. Xử lý khi click vào chuông (Đánh dấu đã đọc)
    const handleBellClick = () => {
        setUnreadCount(0)
        // Lưu thời điểm hiện tại vào localStorage
        localStorage.setItem("last_notification_read_time", new Date().toISOString())
    }

    const handleLogout = async () => {
        try {
            await api.post("/api/auth/logout")
            setUser(null)
            window.location.href = "/"
        } catch (error) {
            console.error("Đăng xuất lỗi:", error)
        }
    }

    const getInitials = (name: string | null) => {
        if (!name) return "U"
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
    }

    return (
        <motion.nav
            variants={{
                visible: { y: 0 },
                hidden: { y: "-100%" },
            }}
            animate={hidden ? "hidden" : "visible"}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className={`fixed left-0 right-0 z-50 transition-all duration-300 ${transparent && atTop
                    ? "top-6 mx-auto max-w-7xl rounded-full bg-white/90 backdrop-blur-md shadow-lg border border-white/20 px-6"
                    : atTop
                        ? "top-6 mx-auto max-w-7xl rounded-full bg-white backdrop-blur-md shadow-lg border border-white/20 px-6"
                        : "top-0 w-full bg-white backdrop-blur-md shadow-md px-6 py-2"
                }`}
        >
            <div className={`flex items-center justify-between ${atTop ? "py-4" : "py-3"}`}>
                <Link href="/" className="flex items-center">
                    <div className="relative h-10 w-32 md:h-12 md:w-40">
                        <Image
                            src="/logo.png"
                            alt="Logo"
                            fill
                            className="object-contain object-left"
                            priority
                        />
                    </div>
                </Link>

                <div className="hidden md:flex items-center gap-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="px-4 py-2 rounded-full text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 font-medium text-sm"
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    {/* --- Notification Bell --- */}
                    <DropdownMenu onOpenChange={(open) => {
                        if (open) handleBellClick()
                    }}>
                        <DropdownMenuTrigger asChild>
                            <button className="relative p-2.5 rounded-full hover:bg-gray-100 transition-colors duration-200 group hidden md:block outline-none">
                                <Bell size={20} className="text-gray-600 group-hover:text-blue-600" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                                )}
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-80 p-0 rounded-xl shadow-xl mt-2 overflow-hidden">
                            <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
                                <span className="font-semibold text-sm">Thông báo</span>
                                {unreadCount > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{unreadCount} mới</span>}
                            </div>
                            <div className="max-h-75 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500 text-sm">
                                        Không có thông báo nào
                                    </div>
                                ) : (
                                    notifications.map((notif) => (
                                        <DropdownMenuItem key={notif.id} className="cursor-pointer p-3 border-b last:border-0 hover:bg-blue-50 focus:bg-blue-50">
                                            <div className="flex gap-3">
                                                <div className="mt-1 min-w-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <p className="text-sm text-gray-800 leading-snug">{notif.message}</p>
                                                    <p className="text-[10px] text-gray-400">
                                                        {formatDistanceToNow(new Date(notif.notificationDate), { addSuffix: true, locale: vi })}
                                                    </p>
                                                </div>
                                            </div>
                                        </DropdownMenuItem>
                                    ))
                                )}
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    {/* ------------------------- */}

                    {loading ? (
                        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
                    ) : user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-gray-100 transition-all duration-200 group outline-none">
                                    <Avatar className="w-8 h-8 border border-gray-200">
                                        <AvatarImage src="/placeholder.svg" alt={user.name || "User"} />
                                        <AvatarFallback className="bg-linear-to-br from-blue-500 to-purple-600 text-white text-xs font-bold">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="hidden lg:flex flex-col items-start mr-1">
                                        <span className="text-sm font-semibold text-gray-800 leading-none">
                                            {user.name?.split(" ").pop() || "User"}
                                        </span>
                                    </div>
                                </button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-72 p-2 rounded-xl shadow-xl mt-2">
                                <div className="px-3 py-3 bg-gray-50 rounded-lg mb-2">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-10 h-10">
                                            <AvatarFallback className="bg-blue-600 text-white font-bold">
                                                {getInitials(user.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="overflow-hidden">
                                            <p className="font-bold text-gray-900 truncate">{user.name}</p>
                                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                        </div>
                                    </div>
                                </div>

                                <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer rounded-lg">
                                    <UserCircle className="mr-2 h-4 w-4" /> Hồ sơ cá nhân
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => router.push("/bookings")} className="cursor-pointer rounded-lg">
                                    <Receipt className="mr-2 h-4 w-4" /> Đơn đặt phòng
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => router.push("/favorites")} className="cursor-pointer rounded-lg">
                                    <Heart className="mr-2 h-4 w-4" /> Khách sạn yêu thích
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg">
                                    <LogOut className="mr-2 h-4 w-4" /> Đăng xuất
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <button
                            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-900 text-white hover:bg-gray-800 transition-all duration-200 font-medium text-sm shadow-md"
                            onClick={() => router.push("/login")}
                        >
                            <User size={16} />
                            <span className="hidden sm:inline">Đăng nhập</span>
                        </button>
                    )}

                    <button
                        className="md:hidden p-2 rounded-full hover:bg-gray-100"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="md:hidden border-t mt-2 pt-4 pb-4 bg-white/95 backdrop-blur rounded-b-3xl px-6"
                >
                    <div className="space-y-2">
                        {navItems.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="block py-2 px-4 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}

                        {/* Mobile Notification Link */}
                        <div className="block py-2 px-4 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors cursor-pointer justify-between items-center" onClick={() => handleBellClick()}>
                            <span>Thông báo</span>
                            {unreadCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount}</span>}
                        </div>

                        {!user && (
                            <div className="pt-4 border-t">
                                <Button
                                    className="w-full bg-gray-900 text-white hover:bg-gray-800"
                                    onClick={() => {
                                        router.push("/login")
                                        setMobileMenuOpen(false)
                                    }}
                                >
                                    <User className="w-4 h-4 mr-2" />
                                    Đăng nhập
                                </Button>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.nav>
    )
}