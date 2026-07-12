import "dotenv/config";
import { PrismaClient } from "../src/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512");
  return `${salt}:${hash.toString("hex")}`;
}

function readJson<T>(filename: string): T {
  const filePath = path.join(__dirname, "..", "data", filename);
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
}

async function main() {
  console.log("Seeding database...");

  // --- Admin user ---
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required before seeding.");
  }
  if (adminPassword.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters long.");
  }
  if (adminPassword.toLowerCase().includes("replace-with")) {
    throw new Error("ADMIN_PASSWORD must be replaced with a real secret before seeding.");
  }

  const adminExists = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!adminExists) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashPassword(adminPassword),
        name: "Admin",
        role: "admin",
      },
    });
    console.log(`  Created admin user (${adminEmail})`);
  } else {
    console.log("  Admin user already exists, skipping");
  }

  // --- Cruises ---
  const cruises = readJson<any[]>("cruises.json");
  for (const c of cruises) {
    const exists = await prisma.cruise.findUnique({ where: { slug: c.slug } });
    if (exists) { console.log(`  Cruise "${c.name}" already exists, skipping`); continue; }
    await prisma.cruise.create({
      data: {
        slug: c.slug,
        name: c.name,
        image: c.image,
        gallery: c.gallery,
        rating: c.rating,
        location: c.location,
        launchYear: c.launchYear,
        hullType: c.hullType || "",
        cabins: c.cabins,
        stars: c.stars || 5,
        amenities: c.amenities,
        price: c.price,
        priceDisplay: c.priceDisplay || "",
        description: c.description,
        highlights: c.highlights,
        itinerary: JSON.parse(JSON.stringify(c.itinerary || [])),
        operator: c.operator,
        route: c.route,
        reviews: {
          create: (c.reviews || []).map((r: any) => ({
            author: r.author,
            content: r.content,
            date: r.date,
            rating: r.rating,
          })),
        },
        rooms: {
          create: (c.rooms || []).map((r: any) => ({
            name: r.name,
            image: r.image,
            size: String(r.size),
            maxGuests: r.maxGuests,
            price: r.price,
            priceDisplay: r.priceDisplay,
            features: r.features,
          })),
        },
      },
    });
    console.log(`  Created cruise: ${c.name}`);
  }

  // --- Hotels ---
  const hotels = readJson<any[]>("hotels.json");
  for (const h of hotels) {
    const exists = await prisma.hotel.findUnique({ where: { slug: h.slug } });
    if (exists) { console.log(`  Hotel "${h.name}" already exists, skipping`); continue; }
    await prisma.hotel.create({
      data: {
        slug: h.slug,
        name: h.name,
        image: h.image,
        gallery: h.gallery,
        rating: h.rating,
        location: h.location,
        address: h.address,
        stars: h.stars,
        amenities: h.amenities,
        price: h.price,
        priceDisplay: h.priceDisplay || "",
        description: h.description,
        highlights: h.highlights,
        checkIn: h.checkIn,
        checkOut: h.checkOut,
        reviews: {
          create: (h.reviews || []).map((r: any) => ({
            author: r.author,
            content: r.content,
            date: r.date,
            rating: r.rating,
          })),
        },
        rooms: {
          create: (h.rooms || []).map((r: any) => ({
            name: r.name,
            image: r.image,
            size: String(r.size),
            maxGuests: r.maxGuests,
            price: r.price,
            priceDisplay: r.priceDisplay,
            features: r.features,
          })),
        },
      },
    });
    console.log(`  Created hotel: ${h.name}`);
  }

  // --- Blogs ---
  const blogs = readJson<any[]>("blogs.json");
  for (const b of blogs) {
    const exists = await prisma.blogPost.findUnique({ where: { slug: b.slug } });
    if (exists) { console.log(`  Blog "${b.title}" already exists, skipping`); continue; }
    await prisma.blogPost.create({
      data: {
        slug: b.slug,
        title: b.title,
        excerpt: b.excerpt,
        content: b.content,
        image: b.image,
        gallery: b.gallery || [],
        category: b.category,
        date: b.date,
        author: b.author,
        readTime: String(b.readTime),
        tags: b.tags,
        relatedSlugs: b.relatedSlugs,
      },
    });
    console.log(`  Created blog: ${b.title}`);
  }

  // --- Bookings ---
  const bookings = readJson<any[]>("bookings.json");
  for (const bk of bookings) {
    await prisma.booking.create({
      data: {
        type: bk.type,
        serviceId: bk.serviceId,
        serviceName: bk.serviceName,
        serviceSlug: bk.serviceSlug,
        roomName: bk.roomName,
        customerName: bk.customerName,
        customerEmail: bk.customerEmail,
        customerPhone: bk.customerPhone,
        checkIn: bk.checkIn,
        checkOut: bk.checkOut,
        guests: bk.guests,
        totalPrice: bk.totalPrice,
        totalPriceDisplay: bk.totalPriceDisplay,
        notes: bk.notes || "",
        status: bk.status,
      },
    });
  }
  if (bookings.length > 0) console.log(`  Created ${bookings.length} bookings`);

  // --- Contacts ---
  const contacts = readJson<any[]>("contacts.json");
  for (const ct of contacts) {
    await prisma.contact.create({
      data: {
        name: ct.name,
        email: ct.email,
        phone: ct.phone,
        subject: ct.subject,
        message: ct.message,
        status: ct.status,
      },
    });
  }
  if (contacts.length > 0) console.log(`  Created ${contacts.length} contacts`);

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
