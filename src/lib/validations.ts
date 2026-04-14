import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Tên không được để trống").max(100),
  email: z.string().email("Email không hợp lệ").max(200),
  password: z.string().min(8, "Mật khẩu phải có ít nhất 8 ký tự").max(100),
  phone: z.string().max(20).optional().default(""),
});

export const contactSchema = z.object({
  name: z.string().min(1, "Tên không được để trống").max(100),
  email: z.string().email("Email không hợp lệ").max(200),
  phone: z.string().min(1, "Số điện thoại không được để trống").max(20),
  subject: z.string().min(1, "Chủ đề không được để trống").max(200),
  message: z.string().min(1, "Nội dung không được để trống").max(5000),
});

export const bookingSchema = z.object({
  type: z.enum(["cruise", "hotel"]),
  serviceId: z.number(),
  serviceName: z.string().max(200),
  serviceSlug: z.string().max(200),
  roomName: z.string().min(1, "Tên phòng không được để trống").max(200),
  customerName: z.string().min(1, "Tên không được để trống").max(100),
  customerEmail: z.string().email("Email không hợp lệ").max(200).optional().default(""),
  customerPhone: z.string().min(1, "Số điện thoại không được để trống").max(20),
  checkIn: z.string().min(1, "Ngày nhận phòng không được để trống"),
  checkOut: z.string().min(1, "Ngày trả phòng không được để trống"),
  guests: z.number().int().min(1).max(100).optional().default(1),
  totalPrice: z.number().min(0).optional().default(0),
  totalPriceDisplay: z.string().optional().default(""),
  notes: z.string().max(2000).optional().default(""),
});

// --- Shared nested schemas (no z.any — matches src/types) ---

const reviewSchema = z.object({
  author: z.string().min(1).max(200),
  content: z.string().max(5000),
  date: z.string().max(50),
  rating: z.number().min(0).max(5),
});

const roomSchema = z.object({
  name: z.string().min(1).max(200),
  image: z.string().max(500).optional().default(""),
  size: z.string().max(50).optional().default(""),
  maxGuests: z.number().int().min(1).max(100).optional().default(1),
  price: z.number().min(0).optional().default(0),
  priceDisplay: z.string().max(50).optional().default(""),
  features: z.array(z.string().max(200)).optional().default([]),
});

const itineraryItemSchema = z.object({
  title: z.string().min(1).max(200),
  details: z.string().max(5000),
});

// --- Admin schemas ---

export const adminBlogSchema = z.object({
  title: z.string().min(1, "Tiêu đề không được để trống").max(300),
  slug: z.string().max(300).optional(),
  excerpt: z.string().max(1000).optional().default(""),
  content: z.array(z.string().max(10000)).optional().default([]),
  image: z.string().max(500).optional().default(""),
  gallery: z.array(z.string().max(500)).optional().default([]),
  category: z.string().max(100).optional().default(""),
  date: z.string().max(50).optional().default(""),
  author: z.string().max(100).optional().default(""),
  readTime: z.string().max(20).optional().default(""),
  tags: z.array(z.string().max(50)).optional().default([]),
  relatedSlugs: z.array(z.string().max(300)).optional().default([]),
});

export const adminCruiseSchema = z.object({
  name: z.string().min(1, "Tên du thuyền không được để trống").max(300),
  slug: z.string().max(300).optional(),
  image: z.string().max(500).optional().default(""),
  gallery: z.array(z.string().max(500)).optional().default([]),
  description: z.string().max(10000).optional().default(""),
  location: z.string().max(200).optional().default(""),
  price: z.number().min(0).optional().default(0),
  priceDisplay: z.string().max(50).optional().default(""),
  rating: z.number().min(0).max(5).optional().default(5),
  stars: z.number().int().min(1).max(5).optional().default(5),
  hullType: z.string().max(100).optional().default(""),
  launchYear: z.number().int().optional().default(0),
  cabins: z.number().int().min(0).optional().default(0),
  amenities: z.array(z.string().max(100)).optional().default([]),
  highlights: z.array(z.string().max(500)).optional().default([]),
  itinerary: z.array(itineraryItemSchema).optional().default([]),
  rooms: z.array(roomSchema).optional().default([]),
  reviews: z.array(reviewSchema).optional().default([]),
  operator: z.string().max(200).optional().default(""),
  route: z.string().max(500).optional().default(""),
});

export const adminHotelSchema = z.object({
  name: z.string().min(1, "Tên khách sạn không được để trống").max(300),
  slug: z.string().max(300).optional(),
  image: z.string().max(500).optional().default(""),
  gallery: z.array(z.string().max(500)).optional().default([]),
  description: z.string().max(10000).optional().default(""),
  location: z.string().max(200).optional().default(""),
  address: z.string().max(500).optional().default(""),
  price: z.number().min(0).optional().default(0),
  priceDisplay: z.string().max(50).optional().default(""),
  rating: z.number().min(0).max(5).optional().default(5),
  stars: z.number().int().min(1).max(5).optional().default(5),
  amenities: z.array(z.string().max(100)).optional().default([]),
  highlights: z.array(z.string().max(500)).optional().default([]),
  rooms: z.array(roomSchema).optional().default([]),
  reviews: z.array(reviewSchema).optional().default([]),
  checkIn: z.string().max(20).optional().default(""),
  checkOut: z.string().max(20).optional().default(""),
});

export const adminBookingStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
  notes: z.string().max(2000).optional(),
});

export const adminContactStatusSchema = z.object({
  status: z.enum(["new", "read", "resolved"]),
});

/**
 * Strip HTML tags to prevent XSS in stored strings
 */
export function sanitize(input: string): string {
  return input.replace(/<[^>]*>/g, "").trim();
}

/**
 * Sanitize all string values in an object
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  // `T` is indexable (extends Record<string, unknown>) but TS can't prove
  // that writing back a sanitized string preserves T's exact shape — a
  // `Record<string, unknown>` view gives us both read and write access
  // without widening the return type to the caller.
  const result: Record<string, unknown> = { ...obj };
  for (const key of Object.keys(result)) {
    const value = result[key];
    if (typeof value === "string") {
      result[key] = sanitize(value);
    }
  }
  return result as T;
}
