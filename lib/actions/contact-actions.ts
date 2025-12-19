/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import nodemailer, { type SendMailOptions } from "nodemailer";

import type { ContactData } from "@/lib/types/contact";
import { contactConfirmationTemplate } from "@/lib/email/templates/contact-confirmation";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false, // true nếu dùng port 465
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export interface ContactFormState {
    status: "idle" | "success" | "error";
    message: string;
}

async function sendConfirmationEmail(data: ContactData) {
    const SUBJECT_HOTEL_NAME = "New Life Fellowship";

    const mailOptions: SendMailOptions = {
        from: process.env.SENDER_EMAIL,
        to: data.email,
        subject: `Xác nhận đã nhận liên hệ | ${SUBJECT_HOTEL_NAME}`,
        html: contactConfirmationTemplate(data),
    };

    await transporter.sendMail(mailOptions);
}

export async function submitContactForm(
    _: ContactFormState,
    formData: FormData
): Promise<ContactFormState> {
    const data: ContactData = {
        name: String(formData.get("fullName") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        phone: String(formData.get("phone") || "").trim(),
        address: String(formData.get("address") || "").trim(),
        message: String(formData.get("content") || "").trim(),
    };

    if (!data.name || !data.email || !data.message) {
        return {
            status: "error",
            message: "Vui lòng điền đầy đủ Họ tên, Email và Nội dung.",
        };
    }

    try {
        // Lưu Google Sheet
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/sheet/contact`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }
        );

        if (!res.ok) {
            throw new Error("Không thể lưu dữ liệu liên hệ");
        }

        // Gửi email xác nhận
        await sendConfirmationEmail(data);

        // Revalidate page
        revalidatePath("/contact");

        return {
            status: "success",
            message: "Gửi yêu cầu thành công! Vui lòng kiểm tra email xác nhận.",
        };
    } catch (error: any) {
        console.error("CONTACT ACTION ERROR:", error);

        return {
            status: "error",
            message: "Có lỗi xảy ra, vui lòng thử lại sau.",
        };
    }
}