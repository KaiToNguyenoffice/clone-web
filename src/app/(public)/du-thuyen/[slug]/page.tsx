import { notFound } from "next/navigation";
import { readCruises } from "@/lib/data";
import {
  getCachedCruiseBySlug,
  getCachedRelatedCruises,
} from "@/lib/cache";
import CruiseDetailContent from "@/components/CruiseDetailContent";
import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mixivivu.com";

// ISR backstop. `unstable_cache` in `lib/cache.ts` is the primary path —
// admin writes hit `revalidateTag("cruise")` for instant invalidation, and
// this 5-minute segment revalidate protects against a write path that
// forgets to call it.
export const revalidate = 300;

export async function generateStaticParams() {
  const cruises = await readCruises();
  return cruises.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cruise = await getCachedCruiseBySlug(slug);
  if (!cruise) return { title: "Khong tim thay" };

  const title = `${cruise.name} - Du thuyen Ha Long`;
  const description = cruise.description.slice(0, 160);
  const url = `${siteUrl}/du-thuyen/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ url: cruise.image, width: 1200, height: 630, alt: cruise.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [cruise.image],
    },
  };
}

export default async function CruiseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [cruise, relatedCruises] = await Promise.all([
    getCachedCruiseBySlug(slug),
    getCachedRelatedCruises(slug, 3),
  ]);
  if (!cruise) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: cruise.name,
    description: cruise.description.slice(0, 300),
    image: cruise.image,
    aggregateRating: cruise.reviews.length > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: cruise.rating,
          reviewCount: cruise.reviews.length,
        }
      : undefined,
    offers: {
      "@type": "Offer",
      price: cruise.price,
      priceCurrency: "VND",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CruiseDetailContent cruise={cruise} relatedCruises={relatedCruises} />
    </>
  );
}
