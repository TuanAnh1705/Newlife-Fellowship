/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Hàm đệ quy giúp làm sạch dữ liệu từ Prisma (Chủ yếu xử lý Decimal)
 */
export function normalizePrismaData(data: any): any {
  if (data === null || data === undefined) return data;
  if (data instanceof Date) return data;
  if (Array.isArray(data)) {
    return data.map(normalizePrismaData);
  }

  if (typeof data === 'object') {
    // Kiem tra kieu Decimal cua Prisma
    if (typeof data.toNumber === 'function') {
      return data.toNumber();
    }
    if ('s' in data && 'e' in data && 'd' in data) {
        return Number(data);
    }

    // Đệ quy cho các keys trong object
    const newObj: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        newObj[key] = normalizePrismaData(data[key]);
      }
    }
    return newObj;
  }
  return data;
}

/**
 * Xây dựng URL tìm kiếm khách sạn (Cơ sở: /allHotel).
 */
export function buildHotelSearchUrl(
  city: string,
  checkInDate?: string,
  checkOutDate?: string
): string {
  const params = new URLSearchParams();
  if (city) {
    params.set("city", city);
  }
  if (checkInDate) {
    params.set("checkin", checkInDate);
  }
  if (checkOutDate) {
    params.set("checkout", checkOutDate);
  }
  return `/allHotel?${params.toString()}`;
}

/**
 * Xây dựng URL tìm kiếm bài viết blog (Cơ sở: /blog).
 */
export function buildBlogSearchUrl(query: string): string {
  const params = new URLSearchParams();
  if (query) {
    params.set("q", query);
  }
  return `/blog?${params.toString()}`;
}

/**
 * Xây dựng URL để xem chi tiết Khách sạn.
 * Đường dẫn: viewHotel/[id]
 */
export function buildHotelViewUrl(hotelId: number): string {
  return `/viewHotel/${hotelId}`;
}

/**
 * Xây dựng URL để xem chi tiết Phòng.
 * Đường dẫn: viewRoom/[id]
 */
export function buildRoomViewUrl(roomId: number): string {
  return `/viewRoom/${roomId}`; 
}