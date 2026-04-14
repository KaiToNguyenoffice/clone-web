export interface Review {
  author: string;
  content: string;
  date: string;
  rating: number;
}

export interface Room {
  name: string;
  image: string;
  size: string;
  maxGuests: number;
  price: number;
  priceDisplay: string;
  features: string[];
}

export interface Cruise {
  id: number;
  slug: string;
  name: string;
  image: string;
  gallery: string[];
  rating: number;
  reviews: Review[];
  location: string;
  launchYear: number;
  hullType: string;
  cabins: number;
  stars: number;
  amenities: string[];
  price: number;
  priceDisplay: string;
  description: string;
  highlights: string[];
  itinerary: { title: string; details: string }[];
  rooms: Room[];
  operator: string;
  route: string;
}

export interface Hotel {
  id: number;
  slug: string;
  name: string;
  image: string;
  gallery: string[];
  rating: number;
  reviews: Review[];
  location: string;
  address: string;
  stars: number;
  amenities: string[];
  price: number;
  priceDisplay: string;
  description: string;
  highlights: string[];
  rooms: Room[];
  checkIn: string;
  checkOut: string;
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type BookingType = "cruise" | "hotel";
export type PaymentMethod = "bank_transfer" | "momo" | "vnpay" | "cash" | "";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";

export interface Booking {
  id: number;
  type: BookingType;
  serviceId: number;
  serviceName: string;
  serviceSlug: string;
  roomName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  totalPriceDisplay: string;
  notes: string;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  paidAt: string | null;
  createdAt: string;
}

export type ContactStatus = "new" | "read" | "resolved";

export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  image: string;
  gallery: string[];
  category: string;
  date: string;
  author: string;
  readTime: string;
  tags: string[];
  relatedSlugs: string[];
}
