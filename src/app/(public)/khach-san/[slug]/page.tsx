import { notFound } from "next/navigation";
import { readHotels } from "@/lib/data";
import {
  getCachedHotelBySlug,
  getCachedRelatedHotels,
} from "@/lib/cache";
import HotelDetailContent from "@/components/HotelDetailContent";
import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mixivivu.com";

// Segment-level ISR backstop; primary invalidation path is tag-based in
// `lib/cache.ts`. See du-thuyen/[slug]/page.tsx for the full rationale.
export const revalidate = 300;

export async function generateStaticParams() {
  const hotels = await readHotels();
  return hotels.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await getCachedHotelBySlug(slug);
  if (!hotel) return { title: "Khong tim thay" };

  const title = `${hotel.name} - Khach san`;
  const description = hotel.description.slice(0, 160);
  const url = `${siteUrl}/khach-san/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ url: hotel.image, width: 1200, height: 630, alt: hotel.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [hotel.image],
    },
  };
}

export default async function HotelDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [hotel, relatedHotels] = await Promise.all([
    getCachedHotelBySlug(slug),
    getCachedRelatedHotels(slug, 3),
  ]);
  if (!hotel) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.description.slice(0, 300),
    image: hotel.image,
    address: {
      "@type": "PostalAddress",
      addressLocality: hotel.location,
      streetAddress: hotel.address,
    },
    starRating: {
      "@type": "Rating",
      ratingValue: hotel.stars,
    },
    aggregateRating: hotel.reviews.length > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: hotel.rating,
          reviewCount: hotel.reviews.length,
        }
      : undefined,
    priceRange: hotel.priceDisplay,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HotelDetailContent hotel={hotel} relatedHotels={relatedHotels} />
    </>
  );
}
