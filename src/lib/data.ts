import "server-only";
import { prisma } from "@/lib/db";
import { Cruise, Hotel, BlogPost, Booking, Contact, Review, Room } from "@/types";

type BookingWriteData = Omit<Booking, "id" | "createdAt"> & {
  customerId?: string | null;
  accessTokenHash: string;
};

// ---------------------------------------------------------------------------
// Read functions (async, Prisma-backed)
// ---------------------------------------------------------------------------

export async function readCruises(): Promise<Cruise[]> {
  const rows = await prisma.cruise.findMany({
    include: { reviews: true, rooms: true },
    orderBy: { id: "asc" },
  });
  return rows.map(mapCruise);
}

export async function readHotels(): Promise<Hotel[]> {
  const rows = await prisma.hotel.findMany({
    include: { reviews: true, rooms: true },
    orderBy: { id: "asc" },
  });
  return rows.map(mapHotel);
}

export async function readBlogs(): Promise<BlogPost[]> {
  const rows = await prisma.blogPost.findMany({ orderBy: { id: "asc" } });
  return rows.map(mapBlog);
}

export async function readBookings(): Promise<Booking[]> {
  const rows = await prisma.booking.findMany({ orderBy: { id: "desc" } });
  return rows.map(mapBooking);
}

export async function readContacts(): Promise<Contact[]> {
  const rows = await prisma.contact.findMany({ orderBy: { id: "desc" } });
  return rows.map(mapContact);
}

// ---------------------------------------------------------------------------
// Read-by-key helpers (indexed lookups — avoid readAll().find())
//
// These use `findUnique` on `slug` / `id` which hit the DB's unique index
// directly. The previous pattern of `(await readAll()).find(...)` loaded
// every row into memory on each request, which turned an O(log n) index
// lookup into O(n) + network transfer of the whole table.
// ---------------------------------------------------------------------------

export async function readCruiseBySlug(slug: string): Promise<Cruise | null> {
  const row = await prisma.cruise.findUnique({
    where: { slug },
    include: { reviews: true, rooms: true },
  });
  return row ? mapCruise(row) : null;
}

export async function readCruiseById(id: number): Promise<Cruise | null> {
  const row = await prisma.cruise.findUnique({
    where: { id },
    include: { reviews: true, rooms: true },
  });
  return row ? mapCruise(row) : null;
}

export async function readHotelBySlug(slug: string): Promise<Hotel | null> {
  const row = await prisma.hotel.findUnique({
    where: { slug },
    include: { reviews: true, rooms: true },
  });
  return row ? mapHotel(row) : null;
}

export async function readHotelById(id: number): Promise<Hotel | null> {
  const row = await prisma.hotel.findUnique({
    where: { id },
    include: { reviews: true, rooms: true },
  });
  return row ? mapHotel(row) : null;
}

export async function readBlogBySlug(slug: string): Promise<BlogPost | null> {
  const row = await prisma.blogPost.findUnique({ where: { slug } });
  return row ? mapBlog(row) : null;
}

export async function readBlogById(id: number): Promise<BlogPost | null> {
  const row = await prisma.blogPost.findUnique({ where: { id } });
  return row ? mapBlog(row) : null;
}

export async function readBookingById(id: number): Promise<Booking | null> {
  const row = await prisma.booking.findUnique({ where: { id } });
  return row ? mapBooking(row) : null;
}

export async function readBookingForAccess(
  id: number,
  accessTokenHash: string | null,
  customerId: string | null
): Promise<Booking | null> {
  if (accessTokenHash) {
    const row = await prisma.booking.findFirst({
      where: { id, accessTokenHash },
    });
    if (row) return mapBooking(row);
  }

  if (customerId) {
    const row = await prisma.booking.findFirst({
      where: { id, customerId },
    });
    if (row) return mapBooking(row);
  }

  return null;
}

export async function readContactById(id: number): Promise<Contact | null> {
  const row = await prisma.contact.findUnique({ where: { id } });
  return row ? mapContact(row) : null;
}

/**
 * Fetch up to `take` cruises excluding the given slug, for the
 * "related cruises" strip on detail pages.
 */
export async function readRelatedCruises(
  excludeSlug: string,
  take = 3
): Promise<Cruise[]> {
  const rows = await prisma.cruise.findMany({
    where: { slug: { not: excludeSlug } },
    include: { reviews: true, rooms: true },
    take,
    orderBy: { id: "asc" },
  });
  return rows.map(mapCruise);
}

export async function readRelatedHotels(
  excludeSlug: string,
  take = 3
): Promise<Hotel[]> {
  const rows = await prisma.hotel.findMany({
    where: { slug: { not: excludeSlug } },
    include: { reviews: true, rooms: true },
    take,
    orderBy: { id: "asc" },
  });
  return rows.map(mapHotel);
}

/**
 * Fetch the blog posts whose slug is in `slugs` (for "related posts"
 * based on `BlogPost.relatedSlugs`). Preserves the order of `slugs`.
 */
export async function readBlogsBySlugs(slugs: string[]): Promise<BlogPost[]> {
  if (slugs.length === 0) return [];
  const rows = await prisma.blogPost.findMany({
    where: { slug: { in: slugs } },
  });
  const bySlug = new Map(rows.map((r) => [r.slug, mapBlog(r)]));
  return slugs
    .map((s) => bySlug.get(s))
    .filter((b): b is BlogPost => b !== undefined);
}

/**
 * List bookings for a given customer email, newest first. Done in the DB
 * via a `where` + `orderBy` rather than loading every booking and filtering.
 */
export async function readBookingsByEmail(email: string): Promise<Booking[]> {
  const rows = await prisma.booking.findMany({
    where: { customerEmail: email },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapBooking);
}

// ---------------------------------------------------------------------------
// Paginated reads (unbounded tables — bookings, contacts)
//
// Admin UIs started choking on these once the tables outgrew the seed data.
// The list endpoints are opt-in paginated via `?page=`: legacy admin pages
// (which still expect a raw array) keep working, while new callers get a
// bounded slice + total count in a single DB round-trip via `Promise.all`.
// ---------------------------------------------------------------------------

export async function readBookingsPaginated(opts: {
  skip: number;
  take: number;
}): Promise<{ data: Booking[]; total: number }> {
  const [rows, total] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { id: "desc" },
      skip: opts.skip,
      take: opts.take,
    }),
    prisma.booking.count(),
  ]);
  return { data: rows.map(mapBooking), total };
}

export async function readContactsPaginated(opts: {
  skip: number;
  take: number;
}): Promise<{ data: Contact[]; total: number }> {
  const [rows, total] = await Promise.all([
    prisma.contact.findMany({
      orderBy: { id: "desc" },
      skip: opts.skip,
      take: opts.take,
    }),
    prisma.contact.count(),
  ]);
  return { data: rows.map(mapContact), total };
}

// ---------------------------------------------------------------------------
// Write functions (Prisma upsert / create)
// ---------------------------------------------------------------------------

/**
 * Pick the fields of `src` whose values are defined. Replaces the
 * per-field `...(src.x !== undefined && { x: src.x })` pattern that used
 * to dominate each `updateX` function — about 80 lines of boilerplate
 * across cruise/hotel/blog/booking/contact.
 *
 * Prisma already ignores `undefined` values in an update payload, BUT we
 * can't just pass `Partial<Cruise>` through because the Cruise type has
 * nested arrays (reviews, rooms) that Prisma expects in a relation-update
 * shape, not a plain array. The fix is to pick an allow-list of scalar
 * keys per entity before handing to Prisma.
 */
function pickDefined<T extends object, K extends keyof T>(
  src: T,
  keys: readonly K[]
): Partial<Pick<T, K>> {
  const out: Partial<Pick<T, K>> = {};
  for (const key of keys) {
    if (src[key] !== undefined) out[key] = src[key];
  }
  return out;
}

const CRUISE_UPDATE_KEYS = [
  "slug", "name", "image", "gallery", "rating", "location", "launchYear",
  "hullType", "cabins", "stars", "amenities", "price", "priceDisplay",
  "description", "highlights", "operator", "route",
] as const satisfies readonly (keyof Cruise)[];

const HOTEL_UPDATE_KEYS = [
  "slug", "name", "image", "gallery", "rating", "location", "address",
  "stars", "amenities", "price", "priceDisplay", "description",
  "highlights", "checkIn", "checkOut",
] as const satisfies readonly (keyof Hotel)[];

const BLOG_UPDATE_KEYS = [
  "slug", "title", "excerpt", "content", "image", "gallery", "category",
  "date", "author", "readTime", "tags", "relatedSlugs",
] as const satisfies readonly (keyof BlogPost)[];

const BOOKING_UPDATE_KEYS = [
  "status", "notes", "paymentMethod", "paymentStatus", "paymentRef",
] as const satisfies readonly (keyof Booking)[];

const CONTACT_UPDATE_KEYS = [
  "status",
] as const satisfies readonly (keyof Contact)[];

export async function writeCruise(data: Omit<Cruise, "id">): Promise<Cruise> {
  const row = await prisma.cruise.create({
    data: {
      slug: data.slug,
      name: data.name,
      image: data.image,
      gallery: data.gallery,
      rating: data.rating,
      location: data.location,
      launchYear: data.launchYear,
      hullType: data.hullType,
      cabins: data.cabins,
      stars: data.stars,
      amenities: data.amenities,
      price: data.price,
      priceDisplay: data.priceDisplay,
      description: data.description,
      highlights: data.highlights,
      itinerary: JSON.parse(JSON.stringify(data.itinerary)),
      operator: data.operator,
      route: data.route,
      reviews: { create: data.reviews },
      rooms: {
        create: data.rooms.map((r) => ({
          name: r.name,
          image: r.image,
          size: r.size,
          maxGuests: r.maxGuests,
          price: r.price,
          priceDisplay: r.priceDisplay,
          features: r.features,
        })),
      },
    },
    include: { reviews: true, rooms: true },
  });
  return mapCruise(row);
}

export async function updateCruise(id: number, data: Partial<Cruise>): Promise<Cruise> {
  const row = await prisma.cruise.update({
    where: { id },
    data: {
      ...pickDefined(data, CRUISE_UPDATE_KEYS),
      // `itinerary` is a JSON column — a plain-tree round-trip coerces it
      // into Prisma.InputJsonValue (strips any class instances / methods).
      ...(data.itinerary !== undefined && {
        itinerary: JSON.parse(JSON.stringify(data.itinerary)),
      }),
    },
    include: { reviews: true, rooms: true },
  });
  return mapCruise(row);
}

export async function deleteCruise(id: number): Promise<void> {
  await prisma.cruise.delete({ where: { id } });
}

export async function writeHotel(data: Omit<Hotel, "id">): Promise<Hotel> {
  const row = await prisma.hotel.create({
    data: {
      slug: data.slug,
      name: data.name,
      image: data.image,
      gallery: data.gallery,
      rating: data.rating,
      location: data.location,
      address: data.address,
      stars: data.stars,
      amenities: data.amenities,
      price: data.price,
      priceDisplay: data.priceDisplay,
      description: data.description,
      highlights: data.highlights,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      reviews: { create: data.reviews },
      rooms: {
        create: data.rooms.map((r) => ({
          name: r.name,
          image: r.image,
          size: r.size,
          maxGuests: r.maxGuests,
          price: r.price,
          priceDisplay: r.priceDisplay,
          features: r.features,
        })),
      },
    },
    include: { reviews: true, rooms: true },
  });
  return mapHotel(row);
}

export async function updateHotel(id: number, data: Partial<Hotel>): Promise<Hotel> {
  const row = await prisma.hotel.update({
    where: { id },
    data: pickDefined(data, HOTEL_UPDATE_KEYS),
    include: { reviews: true, rooms: true },
  });
  return mapHotel(row);
}

export async function deleteHotel(id: number): Promise<void> {
  await prisma.hotel.delete({ where: { id } });
}

export async function writeBlog(data: Omit<BlogPost, "id">): Promise<BlogPost> {
  const row = await prisma.blogPost.create({
    data: {
      slug: data.slug,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      image: data.image,
      gallery: data.gallery,
      category: data.category,
      date: data.date,
      author: data.author,
      readTime: data.readTime,
      tags: data.tags,
      relatedSlugs: data.relatedSlugs,
    },
  });
  return mapBlog(row);
}

export async function updateBlog(id: number, data: Partial<BlogPost>): Promise<BlogPost> {
  const row = await prisma.blogPost.update({
    where: { id },
    data: pickDefined(data, BLOG_UPDATE_KEYS),
  });
  return mapBlog(row);
}

export async function deleteBlog(id: number): Promise<void> {
  await prisma.blogPost.delete({ where: { id } });
}

export async function writeBooking(data: BookingWriteData): Promise<Booking> {
  const row = await prisma.booking.create({
    data: {
      type: data.type,
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      serviceSlug: data.serviceSlug,
      roomName: data.roomName,
      customerId: data.customerId ?? null,
      accessTokenHash: data.accessTokenHash,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      guests: data.guests,
      totalPrice: data.totalPrice,
      totalPriceDisplay: data.totalPriceDisplay,
      notes: data.notes,
      status: data.status,
    },
  });
  return mapBooking(row);
}

export async function updateBooking(id: number, data: Partial<Booking>): Promise<Booking> {
  const row = await prisma.booking.update({
    where: { id },
    data: {
      ...pickDefined(data, BOOKING_UPDATE_KEYS),
      // `paidAt` is stored as a SQL timestamp — incoming strings need to
      // be coerced to Date, and explicit null clears the value.
      ...(data.paidAt !== undefined && {
        paidAt: data.paidAt ? new Date(data.paidAt) : null,
      }),
    },
  });
  return mapBooking(row);
}

export async function writeContact(data: Omit<Contact, "id" | "createdAt">): Promise<Contact> {
  const row = await prisma.contact.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
      status: data.status,
    },
  });
  return mapContact(row);
}

export async function updateContact(id: number, data: Partial<Contact>): Promise<Contact> {
  const row = await prisma.contact.update({
    where: { id },
    data: pickDefined(data, CONTACT_UPDATE_KEYS),
  });
  return mapContact(row);
}

// ---------------------------------------------------------------------------
// Helpers (kept for use across the app)
// ---------------------------------------------------------------------------

export function slugify(text: string): string {
  const vietnameseMap: Record<string, string> = {
    à: "a", á: "a", ả: "a", ã: "a", ạ: "a",
    ă: "a", ắ: "a", ằ: "a", ẳ: "a", ẵ: "a", ặ: "a",
    â: "a", ấ: "a", ầ: "a", ẩ: "a", ẫ: "a", ậ: "a",
    è: "e", é: "e", ẻ: "e", ẽ: "e", ẹ: "e",
    ê: "e", ế: "e", ề: "e", ể: "e", ễ: "e", ệ: "e",
    ì: "i", í: "i", ỉ: "i", ĩ: "i", ị: "i",
    ò: "o", ó: "o", ỏ: "o", õ: "o", ọ: "o",
    ô: "o", ố: "o", ồ: "o", ổ: "o", ỗ: "o", ộ: "o",
    ơ: "o", ớ: "o", ờ: "o", ở: "o", ỡ: "o", ợ: "o",
    ù: "u", ú: "u", ủ: "u", ũ: "u", ụ: "u",
    ư: "u", ứ: "u", ừ: "u", ử: "u", ữ: "u", ự: "u",
    ỳ: "y", ý: "y", ỷ: "y", ỹ: "y", ỵ: "y",
    đ: "d",
  };

  return text
    .toLowerCase()
    .split("")
    .map((char) => vietnameseMap[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------------------------------------
// Prisma → App type mappers
// ---------------------------------------------------------------------------

type PrismaReview = { id: number; author: string; content: string; date: string; rating: number };
type PrismaRoom = { id: number; name: string; image: string; size: string; maxGuests: number; price: number; priceDisplay: string; features: unknown };

function mapReview(r: PrismaReview): Review {
  return { author: r.author, content: r.content, date: r.date, rating: r.rating };
}

function mapRoom(r: PrismaRoom): Room {
  return {
    name: r.name,
    image: r.image,
    size: r.size,
    maxGuests: r.maxGuests,
    price: r.price,
    priceDisplay: r.priceDisplay,
    features: r.features as string[],
  };
}

function mapCruise(row: Record<string, unknown> & { reviews: PrismaReview[]; rooms: PrismaRoom[] }): Cruise {
  return {
    id: row.id as number,
    slug: row.slug as string,
    name: row.name as string,
    image: row.image as string,
    gallery: row.gallery as string[],
    rating: row.rating as number,
    reviews: row.reviews.map(mapReview),
    location: row.location as string,
    launchYear: row.launchYear as number,
    hullType: row.hullType as string,
    cabins: row.cabins as number,
    stars: row.stars as number,
    amenities: row.amenities as string[],
    price: row.price as number,
    priceDisplay: row.priceDisplay as string,
    description: row.description as string,
    highlights: row.highlights as string[],
    itinerary: row.itinerary as { title: string; details: string }[],
    rooms: row.rooms.map(mapRoom),
    operator: row.operator as string,
    route: row.route as string,
  };
}

function mapHotel(row: Record<string, unknown> & { reviews: PrismaReview[]; rooms: PrismaRoom[] }): Hotel {
  return {
    id: row.id as number,
    slug: row.slug as string,
    name: row.name as string,
    image: row.image as string,
    gallery: row.gallery as string[],
    rating: row.rating as number,
    reviews: row.reviews.map(mapReview),
    location: row.location as string,
    address: row.address as string,
    stars: row.stars as number,
    amenities: row.amenities as string[],
    price: row.price as number,
    priceDisplay: row.priceDisplay as string,
    description: row.description as string,
    highlights: row.highlights as string[],
    rooms: row.rooms.map(mapRoom),
    checkIn: row.checkIn as string,
    checkOut: row.checkOut as string,
  };
}

function mapBlog(row: Record<string, unknown>): BlogPost {
  return {
    id: row.id as number,
    slug: row.slug as string,
    title: row.title as string,
    excerpt: row.excerpt as string,
    content: row.content as string[],
    image: row.image as string,
    gallery: row.gallery as string[],
    category: row.category as string,
    date: row.date as string,
    author: row.author as string,
    readTime: row.readTime as string,
    tags: row.tags as string[],
    relatedSlugs: row.relatedSlugs as string[],
  };
}

function mapBooking(row: Record<string, unknown>): Booking {
  return {
    id: row.id as number,
    type: row.type as Booking["type"],
    serviceId: row.serviceId as number,
    serviceName: row.serviceName as string,
    serviceSlug: row.serviceSlug as string,
    roomName: row.roomName as string,
    customerName: row.customerName as string,
    customerEmail: row.customerEmail as string,
    customerPhone: row.customerPhone as string,
    checkIn: row.checkIn as string,
    checkOut: row.checkOut as string,
    guests: row.guests as number,
    totalPrice: row.totalPrice as number,
    totalPriceDisplay: row.totalPriceDisplay as string,
    notes: row.notes as string,
    status: row.status as Booking["status"],
    paymentMethod: (row.paymentMethod as string || "") as Booking["paymentMethod"],
    paymentStatus: (row.paymentStatus as string || "unpaid") as Booking["paymentStatus"],
    paymentRef: (row.paymentRef as string) || "",
    paidAt: row.paidAt ? (row.paidAt as Date).toISOString() : null,
    createdAt: (row.createdAt as Date).toISOString(),
  };
}

function mapContact(row: Record<string, unknown>): Contact {
  return {
    id: row.id as number,
    name: row.name as string,
    email: row.email as string,
    phone: row.phone as string,
    subject: row.subject as string,
    message: row.message as string,
    status: row.status as Contact["status"],
    createdAt: (row.createdAt as Date).toISOString(),
  };
}
