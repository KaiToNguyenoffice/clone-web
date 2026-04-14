import type { MetadataRoute } from "next";
import { readCruises, readHotels, readBlogs } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mixivivu.com";
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/du-thuyen`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/khach-san`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/lien-he`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/doanh-nghiep`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/ve-may-bay`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const cruises = await readCruises();
  const cruisePages: MetadataRoute.Sitemap = cruises.map((c) => ({
    url: `${baseUrl}/du-thuyen/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const hotels = await readHotels();
  const hotelPages: MetadataRoute.Sitemap = hotels.map((h) => ({
    url: `${baseUrl}/khach-san/${h.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const blogs = await readBlogs();
  const blogPages: MetadataRoute.Sitemap = blogs.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...cruisePages, ...hotelPages, ...blogPages];
}
