"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import api from "@/lib/api" // Đảm bảo import api client của bạn
import {
  Building2,
  Bed,
  Calendar,
  Users,
  Briefcase,
  Tag,
  Wifi,
  ChevronDown,
  ChevronRight,
  Home,
  Menu,
  X,
  LogOut,
  Book, // Import icon Logout
} from "lucide-react"

// Định nghĩa kiểu dữ liệu User
interface UserInfo {
  id: number
  name: string | null
  email: string
  role?: string
}

interface MenuItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  isAction?: boolean // Thêm cờ để nhận biết đây là hành động (như logout) chứ không phải link
}

interface MenuSection {
  title: string
  items: MenuItem[]
}

const menuSections: MenuSection[] = [
  {
    title: "Dashboard",
    items: [
      {
        title: "Overview",
        href: "/admin",
        icon: Home,
      },
    ],
  },
  {
    title: "Hotel Management",
    items: [
      {
        title: "Hotels",
        href: "/admin/hotels",
        icon: Building2,
      },
      {
        title: "Rooms",
        href: "/admin/rooms",
        icon: Bed,
      },
    ],
  },
  {
    title: "Booking Management",
    items: [
      {
        title: "Bookings",
        href: "/admin/booking",
        icon: Calendar,
      },
      {
        title: "Services",
        href: "/admin/services",
        icon: Briefcase,
      },
    ],
  },
  {
    title: "Customer Management",
    items: [
      {
        title: "Customers",
        href: "/admin/customer",
        icon: Users,
      },
    ],
  },
  {
    title: "Financial",
    items: [
      {
        title: "Promotions",
        href: "/admin/promotions",
        icon: Tag,
      },
    ],
  },
  {
    title: "Amenities & Policies",
    items: [
      {
        title: "Hotel Amenities",
        href: "/admin/hotel-amenities",
        icon: Wifi,
      },
      {
        title: "Room Amenities",
        href: "/admin/room-amenities",
        icon: Wifi,
      },
      // {
      //   title: "Hotel Policies",
      //   href: "/admin/hotel-policies",
      //   icon: Shield,
      // },
    ],
  },
  {
    title: "Blog",
    items: [
      {
        title: "Post Blog",
        href: "/admin/blog",
        icon: Book,
      },
    ],
  },
  {
    title: "System",
    items: [
      {
        title: "Đăng xuất",
        href: "#", 
        icon: LogOut,
        isAction: true, 
      },
    ],
  },
]

interface AdminSidebarProps {
  className?: string
}

export default function AdminSidebar({ className }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set())
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  
  // State cho User Info
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch thông tin User khi component mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get<{ user: UserInfo }>("/api/auth/me")
        setUser(res.data.user)
      } catch (error) {
        console.error("Failed to fetch user:", error)
        // Nếu lỗi (ví dụ chưa login), có thể redirect hoặc để user là null
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [])

  // Hàm xử lý Logout
  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout")
      setUser(null)
      // Chuyển hướng về trang login hoặc trang chủ
      router.push("/login") 
      router.refresh() // Refresh để reset state của ứng dụng
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const toggleSection = (sectionTitle: string) => {
    const newCollapsed = new Set(collapsedSections)
    if (newCollapsed.has(sectionTitle)) {
      newCollapsed.delete(sectionTitle)
    } else {
      newCollapsed.add(sectionTitle)
    }
    setCollapsedSections(newCollapsed)
  }

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin"
    }
    return pathname.startsWith(href)
  }

  const getInitials = (name: string | null) => {
    if (!name) return "AD"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b px-6">
        <div className="flex items-center space-x-2">
          <Building2 className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Dashboard</h2>
            <p className="text-xs text-gray-500">Management System</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <div className="space-y-2">
          {menuSections.map((section) => (
            <div key={section.title} className="space-y-1">
              <Button
                variant="ghost"
                className="w-full justify-between px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-900"
                onClick={() => toggleSection(section.title)}
              >
                <span>{section.title}</span>
                {collapsedSections.has(section.title) ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>

              {!collapsedSections.has(section.title) && (
                <div className="space-y-1 pl-3">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    
                    // Nếu là action (Logout) thì render Button có onClick
                    if (item.isAction) {
                      return (
                        <Button
                          key={item.title}
                          variant="ghost"
                          className="w-full justify-start px-3 py-2 text-sm font-normal text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={handleLogout}
                        >
                          <Icon className="mr-3 h-4 w-4" />
                          <span className="flex-1 text-left">{item.title}</span>
                        </Button>
                      )
                    }

                    // Nếu là Link bình thường
                    return (
                      <Link key={item.href} href={item.href}>
                        <Button
                          variant={isActive(item.href) ? "secondary" : "ghost"}
                          className={cn(
                            "w-full justify-start px-3 py-2 text-sm font-normal",
                            isActive(item.href) && "bg-blue-50 text-blue-700 font-medium",
                          )}
                          onClick={() => setIsMobileOpen(false)}
                        >
                          <Icon className="mr-3 h-4 w-4" />
                          <span className="flex-1 text-left">{item.title}</span>
                          {item.badge && (
                            <span className="ml-2 rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                              {item.badge}
                            </span>
                          )}
                        </Button>
                      </Link>
                    )
                  })}
                </div>
              )}
              <Separator className="my-2" />
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* User Profile Section */}
      <div className="border-t p-4 bg-gray-50/50">
        <div className="flex items-center space-x-3">
            {loading ? (
                 <div className="flex items-center space-x-3 w-full animate-pulse">
                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-3/4" />
                        <div className="h-2 bg-gray-200 rounded w-1/2" />
                    </div>
                 </div>
            ) : user ? (
                <>
                    <Avatar className="h-9 w-9 border border-gray-200">
                        <AvatarImage src="" /> {/* Có thể thêm user.avatarUrl nếu có */}
                        <AvatarFallback className="bg-blue-600 text-white font-bold text-xs">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate text-gray-900">
                            {user.name || "Administrator"}
                        </p>
                        <p className="text-xs text-gray-500 truncate" title={user.email}>
                            {user.email}
                        </p>
                    </div>
                </>
            ) : (
                <div className="text-xs text-center w-full text-gray-400">
                    Not signed in
                </div>
            )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="fixed top-4 left-4 z-50 md:hidden bg-white shadow-md"
        onClick={() => setIsMobileOpen(true)}
      >
        <Menu className="h-4 w-4" />
      </Button>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
      )}

      <div className={cn("hidden md:flex h-screen w-64 flex-col border-r bg-background", className)}>
        <SidebarContent />
      </div>

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform bg-background transition-transform duration-200 ease-in-out md:hidden shadow-xl",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b px-6">
            <div className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h2 className="text-lg font-bold">Hotel Admin</h2>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setIsMobileOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <SidebarContent />
          </div>
        </div>
      </div>
    </>
  )
}