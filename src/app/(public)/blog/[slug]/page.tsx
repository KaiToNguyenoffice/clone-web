import { notFound } from "next/navigation";
import { readBlogs } from "@/lib/data";
import { getCachedBlogBySlug, getCachedBlogsBySlugs } from "@/lib/cache";
import BlogDetailContent from "@/components/BlogDetailContent";
import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mixivivu.com";

// Segment-level ISR backstop; primary invalidation path is tag-based in
// `lib/cache.ts`. See du-thuyen/[slug]/page.tsx for the full rationale.
export const revalidate = 300;

export async function generateStaticParams() {
  const blogs = await readBlogs();
  return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedBlogBySlug(slug);
  if (!post) return { title: "Khong tim thay" };

  const title = post.title;
  const description = post.excerpt.slice(0, 160);
  const url = `${siteUrl}/blog/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      images: [{ url: post.image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.image],
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = await getCachedBlogBySlug(slug);
  if (!blog) notFound();
  const relatedPosts = await getCachedBlogsBySlugs(blog.relatedSlugs);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.excerpt,
    image: blog.image,
    datePublished: blog.date,
    author: {
      "@type": "Person",
      name: blog.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Mixivivu",
      logo: { "@type": "ImageObject", url: `${siteUrl}/images/logo.webp` },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogDetailContent blog={blog} relatedPosts={relatedPosts} />
    </>
  );
}
