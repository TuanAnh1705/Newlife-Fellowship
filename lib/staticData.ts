// lib/staticData.ts

export const CORE_COMPANY_INFO = {
    // Tiêu đề quan trọng
    title: "Thông tin Về NewLife Fellowship",
    
    // Câu hỏi 1: Chúng tôi làm việc như thế nào?
    howWeWork: {
        heading: "NewLife Fellowship hoạt động như thế nào?",
        content: `NewLife Fellowship hoạt động trên mô hình đối tác, xây dựng hệ thống kết nối trực tiếp và chính thức với hàng trăm đối tác lưu trú đa dạng trên khắp cả nước (khách sạn, homestay, villa). 
        Chúng tôi xác minh thông tin và chất lượng của từng đối tác.
        Quy trình đảm bảo: Đặt phòng tức thì (thông tin chuyển trực tiếp đến đối tác), Thanh toán an toàn (giải pháp trực tuyến bảo vệ thông tin), Hỗ trợ xuyên suốt 24/7.`,
    },

    // Câu hỏi 2: Điều gì tạo nên sự khác biệt của chúng tôi?
    ourDifference: {
        heading: "Điều gì tạo nên sự khác biệt của NewLife Fellowship?",
        content: `Chúng tôi dựa trên các nguyên tắc cốt lõi: 
        1. Cam kết về giá và minh bạch: Giá hiển thị là giá cuối cùng, chính sách hủy phòng và phụ phí được trình bày rõ ràng ngay từ đầu.
        2. Lựa chọn đa dạng và được kiểm chứng: Mạng lưới đối tác rộng lớn, thông tin mô tả và hình ảnh chân thực, có đánh giá từ khách hàng thực.
        3. Ứng dụng công nghệ: Hệ thống được thiết kế để tìm kiếm, so sánh và đặt phòng nhanh chóng, mượt mà, thân thiện với người dùng trên mọi thiết bị.`,
    },

    // Câu hỏi 3: Lợi ích dành cho bạn?
    customerBenefits: {
        heading: "Lợi ích khi đặt phòng qua NewLife Fellowship",
        content: `Khách hàng nhận được 3 lợi ích chính: 
        1. Tự do lựa chọn: Đa dạng loại hình lưu trú, từ nghỉ dưỡng gia đình đến công tác.
        2. Tiết kiệm thời gian và công sức: Mọi thông tin cần thiết được tổng hợp tại một nơi, không cần so sánh nhiều tab.
        3. An tâm tuyệt đối: Chúng tôi là bên thứ ba đáng tin cậy, bảo vệ quyền lợi từ khâu đặt phòng, thanh toán cho đến khi kết thúc kỳ nghỉ. Mọi giao dịch đều được bảo mật.`,
    }
};

/**
 * Hàm tìm kiếm thông tin cốt lõi dựa trên từ khóa người dùng.
 */
export function searchCoreCompanyInfo(query: string): string {
    const lowerQuery = query.toLowerCase();
    let bestMatch = CORE_COMPANY_INFO.title + ". ";

    if (lowerQuery.includes('hoạt động') || lowerQuery.includes('làm việc') || lowerQuery.includes('mô hình')) {
        bestMatch += `${CORE_COMPANY_INFO.howWeWork.heading}: ${CORE_COMPANY_INFO.howWeWork.content}. `;
    }

    if (lowerQuery.includes('khác biệt') || lowerQuery.includes('cốt lõi') || lowerQuery.includes('nguyên tắc')) {
        bestMatch += `${CORE_COMPANY_INFO.ourDifference.heading}: ${CORE_COMPANY_INFO.ourDifference.content}. `;
    }

    if (lowerQuery.includes('lợi ích') || lowerQuery.includes('được gì') || lowerQuery.includes('cho tôi')) {
        bestMatch += `${CORE_COMPANY_INFO.customerBenefits.heading}: ${CORE_COMPANY_INFO.customerBenefits.content}. `;
    }

    if (bestMatch === CORE_COMPANY_INFO.title + ". ") {
        return `Thông tin chi tiết về NewLife Fellowship:\n${CORE_COMPANY_INFO.howWeWork.content}\n${CORE_COMPANY_INFO.ourDifference.content}\n${CORE_COMPANY_INFO.customerBenefits.content}`;
    }

    return bestMatch.trim();
}