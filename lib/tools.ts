// lib/tools.ts

import { FunctionDeclaration, Type } from '@google/genai';
import { prisma } from '@/lib/prisma';
import { buildHotelSearchUrl, buildBlogSearchUrl, buildHotelViewUrl } from './utils';
import { searchCoreCompanyInfo } from './staticData';

// Định nghĩa kiểu dữ liệu cho kết quả trả về của Tool
export type ToolResult = 
  | { type: 'navigation' | 'navigation_blog' | 'navigation_view'; message: string; url: string; result?: string; }
  | { type: 'info_text'; message: string; result: string; };

// Định nghĩa kiểu hàm cho các Tool
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ToolFunction = (...args: any[]) => Promise<ToolResult | { type: 'navigation'; message: string; url: string; }>;

// Khai báo 1: Tìm kiếm Khách sạn CHUNG
export const hotelSearchTool: FunctionDeclaration = {
  name: "navigateToHotelSearch",
  description: "Sử dụng khi người dùng muốn tìm kiếm hoặc đặt khách sạn/phòng. Trả về đường dẫn URL tìm kiếm trong web. Đường dẫn là /allHotel.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: { type: Type.STRING, description: "Tên thành phố (ví dụ: 'Đà Nẵng', 'Nha Trang')." },
      checkInDate: { type: Type.STRING, description: "Ngày check-in mong muốn (YYYY-MM-DD)." },
      checkOutDate: { type: Type.STRING, description: "Ngày check-out mong muốn (YYYY-MM-DD)." },
    },
    required: ["city"],
  },
};

// Khai báo 2: Tìm kiếm Blog/Thông tin chung
export const blogSearchTool: FunctionDeclaration = {
  name: "searchBlogPosts",
  description: "Sử dụng khi người dùng hỏi thông tin chung, kinh nghiệm du lịch, hoặc tìm kiếm bài viết (ví dụ: 'kinh nghiệm du lịch', 'chính sách hủy') trong web. Đường dẫn là /blog và /blog/[id].",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "Từ khóa cần tìm kiếm trong blog." },
    },
    required: ["query"],
  },
};

// Khai báo 3: Tìm Khách sạn CỤ THỂ
export const specificHotelSearchTool: FunctionDeclaration = {
    name: "findSpecificHotel",
    description: "Sử dụng khi người dùng hỏi về một khách sạn cụ thể theo tên và thành phố (ví dụ: 'Khách sạn XYZ ở Đà Nẵng' hoặc 'Tên Khách sạn đó là gì'). Đường dẫn là /viewHotel/[id].",
    parameters: {
        type: Type.OBJECT,
        properties: {
            hotelName: { type: Type.STRING, description: "Tên đầy đủ hoặc một phần của Khách sạn." },
            city: { type: Type.STRING, description: "Tên thành phố mà khách sạn đó tọa lạc." },
        },
        required: ["hotelName", "city"],
    },
};

// Khai báo 4: TÌM THÔNG TIN CÔNG TY/QUY TRÌNH
export const coreInfoSearchTool: FunctionDeclaration = {
    name: "searchCoreInfo",
    description: "Sử dụng khi người dùng hỏi về cách thức NewLife Fellowship hoạt động, lợi ích, sự khác biệt, hay các thông tin giới thiệu chung về công ty.",
    parameters: {
        type: Type.OBJECT,
        properties: {
            query: { type: Type.STRING, description: "Từ khóa liên quan đến thông tin công ty (ví dụ: 'cách hoạt động', 'lợi ích', 'khác biệt')." },
        },
        required: ["query"],
    },
};


// Map các hàm thực thi
export const toolFunctions: Record<string, ToolFunction> = {
  // Hàm thực thi cho tìm kiếm khách sạn CHUNG
  navigateToHotelSearch: ({ city, checkInDate, checkOutDate }: { city: string, checkInDate?: string, checkOutDate?: string }) => {
    const url = buildHotelSearchUrl(city, checkInDate, checkOutDate);
    return Promise.resolve({
      type: "navigation",
      message: `Tuyệt vời! Tôi đã sẵn sàng đưa bạn đến trang tìm kiếm khách sạn ở **${city}**.`,
      url: url,
    });
  },

  // Hàm thực thi cho tìm kiếm blog
  searchBlogPosts: async ({ query }: { query: string }) => {
    const posts = await prisma.blogPost.findMany({
        where: { title: { contains: query } },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { title: true, id: true },
    });

    if (posts.length > 0) {
        const list = posts.map(p => `- ${p.title} (URL: /blog/${p.id})`).join('\n');
        return {
            type: "navigation_blog",
            message: `Tôi đã tìm thấy ${posts.length} bài viết liên quan đến "${query}". Bạn có thể nhấn vào nút bên dưới để xem danh sách.`,
            url: buildBlogSearchUrl(query),
            result: `Tóm tắt các bài viết liên quan: ${list}`
        };
    } else {
         return {
            type: "info_text",
            message: "Xin lỗi, tôi không tìm thấy bài viết nào liên quan đến chủ đề này.",
            result: "Không tìm thấy bài viết."
        };
    }
  },

  // Hàm thực thi cho tìm thông tin công ty
  searchCoreInfo: ({ query }: { query: string }) => {
      const info = searchCoreCompanyInfo(query);
      return Promise.resolve({
          type: "info_text",
          message: "Đây là thông tin về hoạt động và giá trị cốt lõi của chúng tôi:",
          result: info // Gửi kết quả thô cho AI tóm tắt
      });
  },

  // Hàm thực thi cho tìm khách sạn CỤ THỂ
  findSpecificHotel: async ({ hotelName, city }: { hotelName: string, city: string }) => {
      const hotel = await prisma.hotel.findFirst({
          where: {
              name: { contains: hotelName },
              city: { contains: city },
          },
          select: { id: true, name: true },
      });

      if (hotel) {
          const url = buildHotelViewUrl(hotel.id);
          return {
              type: "navigation_view",
              message: `Tôi đã tìm thấy khách sạn **${hotel.name}** ở ${city}. Bạn có muốn xem chi tiết không?`,
              url: url,
              result: `Tìm thấy khách sạn: ${hotel.name} (ID: ${hotel.id})`
          };
      } else {
          return {
              type: "info_text",
              message: `Xin lỗi, tôi không tìm thấy khách sạn nào tên là "${hotelName}" ở ${city}. Bạn có thể thử tìm kiếm chung chung hoặc kiểm tra lại tên.`,
              result: "Khách sạn không tìm thấy, gợi ý tìm kiếm chung."
          };
      }
  }
};

// CẬP NHẬT danh sách tools
export const toolDeclarations = [hotelSearchTool, blogSearchTool, specificHotelSearchTool, coreInfoSearchTool];