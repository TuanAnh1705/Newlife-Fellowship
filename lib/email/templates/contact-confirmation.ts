import type { ContactData } from "@/lib/types/contact";
export function contactConfirmationTemplate(
    data: ContactData,
): string {
    // Sử dụng tên khách sạn cứng
    const HOTEL_NAME_HARDCODED = "New Life Fellowship";

    return `
 <div style="font-family: Arial, sans-serif; line-height:1.6; color:#333">
 <h2>Xin chào ${data.name},</h2>

 <p>
 Cảm ơn bạn đã liên hệ với <strong>${HOTEL_NAME_HARDCODED}</strong>.
 Chúng tôi đã nhận được yêu cầu của bạn và sẽ phản hồi sớm nhất.
 </p>

 <h3>Thông tin bạn đã gửi:</h3>
 <ul>
 <li><strong>Email:</strong> ${data.email}</li>
 ${data.phone ? `<li><strong>Điện thoại:</strong> ${data.phone}</li>` : ""}
 ${data.address ? `<li><strong>Địa chỉ:</strong> ${data.address}</li>` : ""}
 </ul>

 <p><strong>Nội dung:</strong></p>
 <p style="padding: 10px; border-left: 3px solid #0056b3; background-color: #f7f7f7;">${data.message.replace(/\n/g, "<br />")}</p>

 <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
 <p>Trân trọng,<br/>${HOTEL_NAME_HARDCODED}</p>
 </div>
 `;
}