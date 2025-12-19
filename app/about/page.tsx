"use client";

import React from "react";
import Navbar from "@/components/navBar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import {
    Heart,
    BookOpen,
    Rocket,
    Eye,
    Star,
    ShieldCheck,
    Globe,
    Smartphone,
    Search,
    Users,
    RefreshCw,
    Headphones,
    CheckCircle2,
    Facebook,
    Twitter,
    Instagram,
    Phone,
    Mail,
    MapPin
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Navbar */}
            <div className="absolute top-0 left-0 right-0 z-50">
                <Navbar />
            </div>

            {/* Hero Header */}
            <div className="relative h-125 overflow-hidden">
                <Image
                    src="/assets/6.png"
                    alt="NEW LIFE Fellowship Hero"
                    fill
                    priority
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-center px-4">
                    <h1 className="text-6xl font-bold mb-4 bg-linear-to-r from-[#0F4C81] to-[#8C8A1D] bg-clip-text text-transparent pb-2">NEW LIFE Fellowship</h1>
                    <p className="text-2xl font-light italic flex items-center gap-2 ">
                        <Globe className="w-6 h-6" /> Hành trình kết nối những chuyến đi
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-16 space-y-24">

                {/* Section 1: Lời chào từ trái tim */}
                <section className="text-center max-w-4xl mx-auto space-y-6">
                    <div className="flex justify-center mb-4">
                        <Heart className="w-12 h-12 text-rose-500 fill-rose-500" />
                    </div>
                    <h2 className="text-4xl font-bold text-blue-900">LỜI CHÀO TỪ TRÁI TIM</h2>
                    <div className="text-lg text-gray-700 leading-relaxed space-y-4">
                        <p>Xin chào và cảm ơn bạn đã ghé thăm <strong>NEW LIFE Fellowship!</strong></p>
                        <p>
                            Trong một thế giới mà mỗi chuyến đi đều là một câu chuyện đáng giá, chúng tôi tin rằng điểm khởi đầu hoàn hảo chính là một nơi lưu trú tuyệt vời. Từ những khách sạn sang trọng giữa lòng thành phố, những homestay bình yên giữa núi rừng, cho đến những resort nghỉ dưỡng bên bờ biển xanh, chúng tôi hiểu rằng mỗi hành trình đều cần một &quot;ngôi nhà thứ hai&quot; phù hợp.
                        </p>
                        <p>
                            <strong>NEW LIFE Fellowship</strong> được sinh ra từ chính niềm đam mê khám phá và mong muốn mang đến sự tiện lợi tối ưu cho mọi du khách. Chúng tôi không chỉ là một nền tảng đặt phòng – chúng tôi là người bạn đồng hành, là cầu nối đáng tin cậy giữa bạn và những trải nghiệm lưu trú đáng nhớ trên khắp mọi miền đất nước và hơn thế nữa.
                        </p>
                    </div>
                </section>

                {/* Section 2: Câu chuyện của chúng tôi */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="relative h-100 rounded-2xl overflow-hidden shadow-xl">
                        <Image
                            src="/assets/7.png" // Thay đường dẫn ảnh lễ tân/khách sạn
                            alt="Our Story"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 text-blue-800">
                            <BookOpen className="w-8 h-8" />
                            <h2 className="text-3xl font-bold uppercase">Câu chuyện của chúng tôi</h2>
                        </div>
                        <p className="text-blue-600 italic font-medium">Từ ý tưởng đến hành trình</p>
                        <div className="text-gray-700 leading-relaxed space-y-4">
                            <p>
                                Hành trình của NEW LIFE Fellowship bắt đầu từ một nhận thức đơn giản: việc tìm kiếm và đặt một chỗ ở lý tưởng đôi khi là thử thách với quá nhiều lựa chọn, thông tin không rõ ràng và sự lo lắng về chất lượng.
                            </p>
                            <p>
                                Vì vậy, chúng tôi quyết định xây dựng một không gian nơi sự <strong>MINH BẠCH, ĐA DẠNG</strong> và <strong>TIỆN LỢI</strong> là những nguyên tắc nền tảng. Chúng tôi dành thời gian để kết nối, thẩm định và hợp tác chặt chẽ với một mạng lưới đối tác lưu trú rộng khắp.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section 3: Sứ mệnh & Tầm nhìn */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8 order-2 md:order-1">
                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold text-blue-900 flex items-center gap-3">
                                <Rocket className="w-8 h-8 text-orange-500" /> SỨ MỆNH
                            </h2>
                            <p className="text-lg text-gray-700">
                                Đơn giản hóa việc lên kế hoạch du lịch của bạn. Biến việc tìm chỗ ở từ một nhiệm vụ phức tạp trở thành một trải nghiệm thú vị.
                            </p>
                        </div>
                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold text-blue-900 flex items-center gap-3">
                                <Eye className="w-8 h-8 text-purple-500" /> TẦM NHÌN
                            </h2>
                            <p className="text-lg text-gray-700">
                                Trở thành đối tác lưu trú được tin cậy và yêu thích hàng đầu, được công nhận bởi sự sáng tạo và chất lượng dịch vụ vượt trội.
                            </p>
                        </div>
                    </div>
                    <div className="relative h-100 rounded-2xl overflow-hidden shadow-xl order-1 md:order-2">
                        <Image
                            src="/assets/8.png" 
                            alt="Mission and Vision"
                            fill
                            className="object-cover"
                        />
                    </div>
                </section>

                {/* Section 4: Điều gì đặc biệt */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-8 rounded-3xl">
                    {/* Grid ảnh bên trái */}
                    <div className="grid grid-cols-2 gap-4 items-center">
                        <div className="relative h-125 w-125  rounded-xl overflow-hidden">
                            <Image src="/assets/9.png" alt={`Feature`} fill className="object-contain" />
                        </div>
                    </div>

                    <div className="space-y-8">
                        <h2 className="text-3xl font-bold text-blue-900 uppercase">✨ Điều gì đặc biệt?</h2>
                        <div className="space-y-6">
                            <FeatureItem
                                icon={<Smartphone className="text-rose-400" />}
                                title="Giao Diện Thông Minh"
                                desc="Công cụ tìm kiếm với bộ lọc chi tiết giúp bạn tìm đúng chỗ ở trong vài giây."
                            />
                            <FeatureItem
                                icon={<Star className="text-yellow-500" />}
                                title="Đánh Giá Chân Thực"
                                desc="Chúng tôi trân trọng mọi đánh giá từ khách hàng thực để bạn có cái nhìn toàn diện."
                            />
                            <FeatureItem
                                icon={<RefreshCw className="text-emerald-500" />}
                                title="Ưu Đãi Độc Quyền"
                                desc="Nhờ mạng lưới đối tác rộng, chúng tôi thường xuyên có giá ưu đãi hấp dẫn."
                            />
                            <FeatureItem
                                icon={<ShieldCheck className="text-blue-500" />}
                                title="Thanh Toán An Toàn"
                                desc="Tích hợp nhiều phương thức phổ biến, được bảo vệ bởi công nghệ mã hóa hàng đầu."
                            />
                        </div>
                    </div>
                </section>

                {/* Section 5: Giá trị cốt lõi */}
                <section className="space-y-12">
                    <div className="text-center">
                        <h2 className="text-4xl font-bold text-blue-900 flex items-center justify-center gap-3">
                            <Heart className="w-10 h-10 text-rose-500" /> GIÁ TRỊ CỐT LÕI
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                        <CoreValueItem
                            icon={<Users className="text-blue-500" />}
                            title="Khách Hàng Là Trung Tâm"
                            desc="Mọi quyết định, từ thiết kế sản phẩm đến chính sách dịch vụ, đều xuất phát từ việc lắng nghe và thấu hiểu nhu cầu thực tế của bạn."
                        />
                        <CoreValueItem
                            icon={<Search className="text-slate-600" />}
                            title="Minh Bạch Tuyệt Đối"
                            desc="Chúng tôi cam kết hiển thị giá cuối cùng rõ ràng, cùng tất cả các điều khoản liên quan. Không chi phí ẩn, không bất ngờ."
                        />
                        <CoreValueItem
                            icon={<CheckCircle2 className="text-emerald-500" />}
                            title="Sự Đa Dạng và Chất Lượng"
                            desc="Tự hào mang đến thư viện lựa chọn phong phú, đáp ứng mọi ngân sách và phong cách du lịch của mỗi khách hàng."
                        />
                        <CoreValueItem
                            icon={<Rocket className="text-orange-500" />}
                            title="Đổi Mới và Tiện Lợi"
                            desc="Không ngừng cải tiến công nghệ để quy trình tìm kiếm, so sánh và đặt phòng trở nên nhanh chóng, mượt mà trên mọi thiết bị."
                        />
                        <CoreValueItem
                            icon={<Headphones className="text-rose-500" />}
                            title="Hỗ Trợ Tận Tâm 24/7"
                            desc="Đội ngũ chăm sóc khách hàng luôn sẵn sàng hỗ trợ bạn mọi lúc, mọi nơi, đảm bảo mọi chuyến đi đều diễn ra suôn sẻ."
                        />
                    </div>
                </section>

                {/* CTA & Contact Info */}
                <section className="text-center space-y-8 py-12 border-t border-gray-200">
                    <div className="space-y-4">
                        <p className="text-xl text-blue-700 italic font-medium">
                            &quot;Hành trình vạn dặm bắt đầu từ một bước chân. Hãy để chúng tôi giúp bạn biến những kế hoạch thành kỷ niệm đáng nhớ.&quot;
                        </p>
                        <p className="text-2xl font-bold text-blue-900">Hãy bắt đầu hành trình của bạn ngay hôm nay!</p>
                    </div>

                    <div className="flex flex-col items-center gap-4 text-gray-700">
                        <p className="flex items-center gap-2 font-semibold text-lg"><Phone className="w-5 h-5 text-blue-600" /> Hotline hỗ trợ: +84 76666 8649</p>
                        <p className="flex items-center gap-2 font-semibold text-lg"><Mail className="w-5 h-5 text-blue-600" /> Email: contact@hotel.hotelcom</p>
                        <p className="flex items-center gap-2 font-semibold text-lg"><MapPin className="w-5 h-5 text-blue-600" /> Địa chỉ: Hòa Quý, Đà Nẵng</p>
                    </div>

                    <div className="flex justify-center gap-6">
                        <Link href="#" className="p-3 bg-blue-100 rounded-full text-blue-700 hover:bg-blue-600 hover:text-white transition-all"><Facebook /></Link>
                        <Link href="#" className="p-3 bg-blue-100 rounded-full text-blue-400 hover:bg-blue-400 hover:text-white transition-all"><Twitter /></Link>
                        <Link href="#" className="p-3 bg-pink-100 rounded-full text-pink-600 hover:bg-pink-600 hover:text-white transition-all"><Instagram /></Link>
                    </div>
                    <Link href="/contact">
                        <Button size="lg" className="px-12 py-8 text-xl bg-blue-600 hover:bg-blue-700 shadow-xl rounded-full">
                            LIÊN HỆ NGAY VỚI CHÚNG TÔI
                        </Button>
                    </Link>
                </section>

            </div>

            <Footer />
        </div>
    );
}

// --- Sub-components for cleaner code ---

function FeatureItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
    return (
        <div className="flex gap-4 items-start">
            <div className="p-3 bg-gray-50 rounded-xl shadow-sm">{icon}</div>
            <div className="space-y-1">
                <h3 className="font-bold text-gray-800 text-lg">{title}:</h3>
                <p className="text-gray-600 leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}

function CoreValueItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
    return (
        <div className="flex gap-5 p-6 rounded-2xl bg-white border border-gray-100 hover:shadow-md transition-shadow">
            <div className="shrink-0">{icon}</div>
            <div className="space-y-2">
                <h3 className="text-xl font-bold text-blue-900">{title}:</h3>
                <p className="text-gray-700 text-lg leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}