"use client";

import React, { useEffect } from "react";
import Navbar from "@/components/navBar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, User, Send, Loader2, Home } from "lucide-react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { submitContactForm } from "@/lib/actions/contact-actions";
import toast from "react-hot-toast";
import Image from "next/image";

// --- Constants ---
const initialFormState = {
    message: "",
    status: 'idle' as 'success' | 'error' | 'idle',
};

// Thông tin 
const aboutUs = {
    address: "Hòa Quý, Đà Nẵng",
    phone: "+84 76666 8649",
    email: "contact@hotel.com",
    mapCoords: { lat: 16.035, lng: 108.21 }
};

// --- Submit Button Component ---
function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <Button
            type="submit"
            disabled={pending}
            className="w-full h-12 text-lg font-semibold bg-blue-600 hover:bg-blue-700 transition-colors"
        >
            {pending ? (
                <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" /> Đang gửi...
                </span>
            ) : (
                <span className="flex items-center gap-2">
                    <Send className="h-5 w-5" /> Gửi Yêu Cầu
                </span>
            )}
        </Button>
    );
}

export default function ContactPage() {

    const [state, formAction] = useActionState(submitContactForm, initialFormState);
    useEffect(() => {
        if (state.status === 'success') {
            toast.success(state.message);
            (document.getElementById('contact-form') as HTMLFormElement)?.reset();
        } else if (state.status === 'error') {
            toast.error(state.message);
        }
    }, [state]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <div className="absolute top-0 left-0 right-0 z-50">
                <Navbar />
            </div>


            {/*Image Header */}
            <div className="relative h-96 overflow-hidden">
                <Image
                    src="/assets/1.jpg" 
                    alt="Background Image"
                    fill
                    priority
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <h1 className="text-5xl font-bold text-white drop-shadow-lg">LIÊN HỆ VỚI CHÚNG TÔI</h1>
                </div>
            </div>

            {/* Body Content */}
            <div className="max-w-6xl mx-auto px-4 py-16 space-y-16">

                {/* Contact Form & About Us */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Form  */}
                    <Card className="lg:col-span-2 shadow-2xl border-gray-200">
                        <CardHeader>
                            <CardTitle className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                                <Send className="w-6 h-6 text-blue-600" />
                                Gửi Yêu Cầu Hỗ Trợ
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {/* Gán Server Action cho form */}
                            <form action={formAction} id="contact-form" className="space-y-6">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="fullName" className="flex items-center gap-2 mb-1"><User className="w-4 h-4" /> Họ và Tên *</Label>
                                        <Input id="fullName" name="fullName" required placeholder="Nguyễn Văn A" />
                                    </div>
                                    <div>
                                        <Label htmlFor="email" className="flex items-center gap-2 mb-1"><Mail className="w-4 h-4" /> Email *</Label>
                                        <Input id="email" name="email" type="email" required placeholder="contact@example.com" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="phone" className="flex items-center gap-2 mb-1"><Phone className="w-4 h-4" /> Số điện thoại</Label>
                                        <Input id="phone" name="phone" type="tel" placeholder="0901 234 567" />
                                    </div>
                                    <div>
                                        <Label htmlFor="address" className="flex items-center gap-2 mb-1"><Home className="w-4 h-4" /> Địa chỉ</Label>
                                        <Input id="address" name="address" placeholder="123 Phố Huế, Hà Nội" />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="content" className="flex items-center gap-2 mb-1">Nội dung liên hệ *</Label>
                                    <Textarea id="content" name="content" required rows={5} placeholder="Chi tiết yêu cầu của bạn..." />
                                </div>

                                <SubmitButton />
                            </form>
                        </CardContent>
                    </Card>

                    {/* About Us*/}
                    <Card className="lg:col-span-1 shadow-lg border-gray-200 h-fit">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-3xl font-bold text-gray-800">VỀ CHÚNG TÔI</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Thông tin liên hệ) */}
                            <div className="space-y-3 text-lg">
                                <div className="flex items-start gap-3 text-gray-700">
                                    <MapPin className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
                                    <p className="font-medium">Địa chỉ: {aboutUs.address}</p>
                                </div>
                                <div className="flex items-start gap-3 text-gray-700">
                                    <Phone className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
                                    <p className="font-medium">Điện thoại: {aboutUs.phone}</p>
                                </div>
                                <div className="flex items-start gap-3 text-gray-700">
                                    <Mail className="w-5 h-5 text-blue-500 shrink-0 mt-1" />
                                    <p className="font-medium">Email: {aboutUs.email}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                {/* Map Section */}
                <div className="space-y-6">
                    <h2 className="text-3xl font-bold text-gray-800 border-b pb-3 flex items-center gap-3">
                        <MapPin className="w-6 h-6 text-blue-600" />
                        Vị trí trên bản đồ
                    </h2>

                    <Card className="shadow-xl border-gray-200 overflow-hidden">
                        <CardContent className="p-0 h-96">
                            <iframe
                                src={`https://www.google.com/maps?q=${encodeURIComponent(
                                    aboutUs.address
                                )}&output=embed`}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </CardContent>
                    </Card>
                </div>

            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
}