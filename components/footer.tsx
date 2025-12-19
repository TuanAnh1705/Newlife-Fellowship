"use client"

import { Facebook, Twitter, Instagram, Mail, Phone, MapPinIcon, ChevronRight } from "lucide-react"
import Image from "next/image" // Import thêm Image của Next.js
import Link from "next/link"

export default function Footer() {
    return (
        <footer className="relative bg-[#2C3E50] text-white pt-16 pb-8 overflow-hidden">
            {/* --- Background & Họa tiết trang trí --- */}
            <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
                <Image src="/assets/4.jpg" alt="pattern" fill className="object-cover" />
            </div>
            {/* Lớp phủ màu gradient nhẹ */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/30 z-0 pointer-events-none"></div>


            <div className="container mx-auto px-4 max-w-7xl relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 text-sm mb-12">

                    {/* --- Logo & Giới thiệu --- */}
                    <div className="lg:col-span-2 space-y-6">
                        <Link href="/" className="inline-block">
                            <Image src="/logo.png" alt="NEW LIFE Fellowship Logo" width={180} height={60} className="mb-2" />
                        </Link>
                        <p className="text-gray-300 leading-relaxed pr-0 lg:pr-12">
                            NEW LIFE Fellowship được sinh ra từ chính niềm đam mê khám phá và mong muốn mang đến sự tiện lợi tối ưu cho mọi du khách. Chúng tôi không chỉ là một nền tảng đặt phòng – chúng tôi là người bạn đồng hành, là cầu nối đáng tin cậy giữa bạn và những trải nghiệm lưu trú đáng nhớ.
                        </p>
                        <p className="text-blue-400 font-medium italic">&quot;Hành trình kết nối những chuyến đi&quot;</p>
                    </div>


                    {/* --- Liên kết Nhanh --- */}
                    <div>
                        <h4 className="text-lg font-bold mb-6 uppercase text-white tracking-wider relative inline-block after:content-[''] after:absolute after:left-0 after:-bottom-2 after:w-12 after:h-1 after:bg-blue-500 after:rounded-full">
                            Website
                        </h4>
                        <ul className="space-y-3">
                            {[
                                { href: "/", label: "Trang chủ" },
                                { href: "/allRoom", label: "Phòng nghỉ" },
                                { href: "/allHotel", label: "Khách Sạn" },
                                { href: "/about", label: "Về chúng tôi" }, 
                                { href: "/contact", label: "Liên hệ" },
                            ].map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="group flex items-center text-gray-300 hover:text-blue-400 transition-colors">
                                        <ChevronRight size={16} className="mr-2 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>


                    {/* --- Cột 3: Thông tin Liên hệ & Mạng xã hội --- */}
                    <div>
                        <h4 className="text-lg font-bold mb-6 uppercase text-white tracking-wider relative inline-block after:content-[''] after:absolute after:left-0 after:-bottom-2 after:w-12 after:h-1 after:bg-blue-500 after:rounded-full">
                            Kết nối
                        </h4>
                        
                        <ul className="space-y-4 text-gray-300 mb-8">
                            <li className="flex items-start space-x-3 group">
                                <MapPinIcon size={20} className="mt-1 shrink-0 text-blue-500 group-hover:text-blue-400 transition-colors" />
                                <span>Hòa Quý, Đà Nẵng, Việt Nam</span>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <Phone size={20} className="text-blue-500 group-hover:text-blue-400 transition-colors" />
                                <a href="tel:+84766668649" className="hover:text-blue-400 transition-colors">+84 76666 8649</a>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <Mail size={20} className="text-blue-500 group-hover:text-blue-400 transition-colors" />
                                <a href="mailto:contact@hotel.com" className="hover:text-blue-400 transition-colors">contact@hotel.com</a>
                            </li>
                        </ul>

                        {/* Mạng xã hội */}
                        <div className="flex space-x-3">
                            <SocialLink href="#" icon={<Facebook size={20} />} color="bg-[#1877F2]" />
                            <SocialLink href="#" icon={<Twitter size={20} />} color="bg-[#1DA1F2]" />
                            <SocialLink href="#" icon={<Instagram size={20} />} color="bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500" />
                        </div>
                    </div>

                </div>

                {/* --- (Copyright Bar) --- */}
                <div className="border-t border-gray-700/50 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm">
                    <p className="mb-4 md:mb-0 text-center md:text-left">
                        © {new Date().getFullYear()} <span className="text-blue-400 font-semibold">NEW LIFE Fellowship</span>. All rights reserved.
                    </p>
                    <ul className="flex space-x-6">
                        <li><Link href="#" className="hover:text-blue-400 transition-colors">Điều khoản sử dụng</Link></li>
                        <li><Link href="#" className="hover:text-blue-400 transition-colors">Chính sách bảo mật</Link></li>
                    </ul>
                </div>
            </div>
        </footer>
    )
}

// Component con cho nút Mạng xã hội
function SocialLink({ href, icon, color }: { href: string, icon: React.ReactNode, color: string }) {
    return (
        <a href={href} className={`${color} p-2.5 rounded-full text-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300 flex items-center justify-center`}>
            {icon}
        </a>
    )
}