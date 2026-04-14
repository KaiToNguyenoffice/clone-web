"use client";

import { BlogPost } from "@/types";
import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import {
  ChevronRight,
  Calendar,
  Clock,
  User,
  Tag,
  ArrowLeft,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState } from "react";

/* ─── Markdown-like content parser ─── */

function parseInlineBold(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-gray-900">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function renderContentBlock(block: string, blockIndex: number) {
  const lines = block.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul
          key={`list-${blockIndex}-${elements.length}`}
          className="list-disc list-inside space-y-2 text-gray-700 leading-relaxed ml-2 mb-4"
        >
          {listItems.map((item, i) => (
            <li key={i}>{parseInlineBold(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, lineIndex) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith("## ")) {
      flushList();
      const headingText = trimmed.slice(3);
      const headingId = `heading-${blockIndex}-${lineIndex}`;
      elements.push(
        <h2
          key={`h2-${blockIndex}-${lineIndex}`}
          id={headingId}
          className="text-xl font-bold text-gray-900 mt-8 mb-4"
        >
          {headingText}
        </h2>
      );
    } else if (trimmed.startsWith("### ")) {
      flushList();
      const headingText = trimmed.slice(4);
      elements.push(
        <h3
          key={`h3-${blockIndex}-${lineIndex}`}
          className="text-lg font-semibold text-gray-800 mt-6 mb-3"
        >
          {headingText}
        </h3>
      );
    } else if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.slice(2));
    } else if (/^\d+\.\s/.test(trimmed)) {
      flushList();
      elements.push(
        <p
          key={`p-${blockIndex}-${lineIndex}`}
          className="text-gray-700 leading-relaxed mb-2 ml-2"
        >
          {parseInlineBold(trimmed)}
        </p>
      );
    } else {
      flushList();
      elements.push(
        <p
          key={`p-${blockIndex}-${lineIndex}`}
          className="text-gray-700 leading-relaxed mb-4"
        >
          {parseInlineBold(trimmed)}
        </p>
      );
    }
  });

  flushList();
  return elements;
}

/* ─── Extract h2 headings for ToC ─── */

function extractHeadings(content: string[]) {
  const headings: { text: string; id: string }[] = [];
  content.forEach((block, blockIndex) => {
    const lines = block.split("\n");
    lines.forEach((line, lineIndex) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("## ")) {
        headings.push({
          text: trimmed.slice(3),
          id: `heading-${blockIndex}-${lineIndex}`,
        });
      }
    });
  });
  return headings;
}

/* ─── Component ─── */

export default function BlogDetailContent({
  blog,
  relatedPosts,
}: {
  blog: BlogPost;
  relatedPosts: BlogPost[];
}) {
  const [copied, setCopied] = useState(false);

  const headings = useMemo(() => {
    return extractHeadings(blog.content);
  }, [blog]);

  const truncatedTitle =
    blog.title.length > 40 ? blog.title.slice(0, 40) + "..." : blog.title;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      "_blank"
    );
  };

  const handleShareTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(blog.title)}`,
      "_blank"
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/30">
      {/* ═══ A. Breadcrumbs ═══ */}
      <nav className="max-w-7xl mx-auto px-4 pt-6 pb-2">
        <ol className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
          <li>
            <Link href="/" className="hover:text-teal-600 transition-colors">
              Trang chủ
            </Link>
          </li>
          <ChevronRight size={14} className="shrink-0" />
          <li>
            <Link href="/blog" className="hover:text-teal-600 transition-colors">
              Blog
            </Link>
          </li>
          <ChevronRight size={14} className="shrink-0" />
          <li className="text-gray-900 font-medium truncate max-w-[250px]">
            {truncatedTitle}
          </li>
        </ol>
      </nav>

      {/* ═══ B. Article Header ═══ */}
      <header className="max-w-7xl mx-auto px-4 pb-6">
        <div className="hero-reveal">
          <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-200 mb-4 text-xs font-medium">
            {blog.category}
          </Badge>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-5 max-w-3xl hero-reveal hero-reveal-delay-1">
            {blog.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4 hero-reveal hero-reveal-delay-2">
            <span className="inline-flex items-center gap-1.5">
              <User size={15} className="text-teal-600" />
              {blog.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} className="text-teal-600" />
              {blog.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={15} className="text-teal-600" />
              {blog.readTime}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 hero-reveal hero-reveal-delay-3">
            {blog.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <Tag size={11} className="mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </header>

      {/* ═══ C. Featured Image ═══ */}
      <ScrollReveal className="max-w-7xl mx-auto px-4 mb-10">
        <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden shadow-lg">
          <Image
            src={blog.image}
            alt={blog.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 1200px"
            priority
          />
        </div>
      </ScrollReveal>

      {/* ═══ D. Article Content + Sidebar ═══ */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main content */}
          <article className="lg:col-span-8">
            <ScrollReveal>
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
                <div className="max-w-none prose-headings:scroll-mt-24">
                  {blog.content.map((block, i) => (
                    <div key={i}>
                      {renderContentBlock(block, i)}
                      {i < blog.content.length - 1 && <div className="my-2" />}
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* ═══ E. Share Section ═══ */}
            <ScrollReveal className="mt-8">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Share2 size={18} className="text-teal-600" />
                  Chia sẻ bài viết
                </h3>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    onClick={handleShareFacebook}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    Facebook
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 hover:bg-sky-50 hover:text-sky-500 hover:border-sky-200 transition-colors"
                    onClick={handleShareTwitter}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                    Twitter
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 hover:bg-teal-50 hover:text-teal-600 hover:border-teal-200 transition-colors"
                    onClick={handleCopyLink}
                  >
                    <Share2 size={18} />
                    {copied ? "Đã sao chép!" : "Sao chép liên kết"}
                  </Button>
                </div>
                <div className="border-t border-gray-100 mt-6" />
              </div>
            </ScrollReveal>
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 space-y-6">
              {/* Table of Contents */}
              {headings.length > 0 && (
                <ScrollReveal direction="right">
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-teal-600"
                      >
                        <line x1="8" y1="6" x2="21" y2="6" />
                        <line x1="8" y1="12" x2="21" y2="12" />
                        <line x1="8" y1="18" x2="21" y2="18" />
                        <line x1="3" y1="6" x2="3.01" y2="6" />
                        <line x1="3" y1="12" x2="3.01" y2="12" />
                        <line x1="3" y1="18" x2="3.01" y2="18" />
                      </svg>
                      Mục lục
                    </h3>
                    <nav className="space-y-1.5">
                      {headings.map((h, i) => (
                        <a
                          key={i}
                          href={`#${h.id}`}
                          className="block text-sm text-muted-foreground hover:text-teal-600 hover:bg-teal-50 rounded-lg px-3 py-2 transition-colors leading-snug"
                        >
                          {h.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                </ScrollReveal>
              )}

              {/* Related posts sidebar */}
              {relatedPosts.length > 0 && (
                <ScrollReveal direction="right" delay={150}>
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Bài viết liên quan
                    </h3>
                    <div className="space-y-4">
                      {relatedPosts.slice(0, 3).map((related) => (
                        <Link
                          key={related.id}
                          href={`/blog/${related.slug}`}
                          className="flex gap-3 group"
                        >
                          <div className="relative w-20 h-16 rounded-lg overflow-hidden shrink-0">
                            <Image
                              src={related.image}
                              alt={related.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                              sizes="80px"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-teal-600 transition-colors leading-snug">
                              {related.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                              <Calendar size={11} />
                              {related.date}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              )}

              {/* Back to blog */}
              <ScrollReveal direction="right" delay={300}>
                <Link href="/blog">
                  <Button
                    variant="outline"
                    className="w-full gap-2 hover:bg-teal-50 hover:text-teal-600 hover:border-teal-200 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Quay lại trang Blog
                  </Button>
                </Link>
              </ScrollReveal>
            </div>
          </aside>
        </div>
      </div>

      {/* ═══ F. Related Posts (bottom) ═══ */}
      {relatedPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-12">
          <ScrollReveal>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Bài viết liên quan
            </h2>
          </ScrollReveal>
          <ScrollReveal stagger>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.slice(0, 3).map((related) => (
                <Link
                  key={related.id}
                  href={`/blog/${related.slug}`}
                  className="group"
                >
                  <div className="card-hover bg-white border border-gray-200 rounded-2xl overflow-hidden h-full flex flex-col">
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={related.image}
                        alt={related.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-teal-600/90 text-white text-xs backdrop-blur-sm">
                          {related.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                        <Calendar size={12} />
                        {related.date}
                      </p>
                      <h3 className="font-bold text-sm text-gray-900 leading-snug mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors flex-1">
                        {related.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {related.excerpt}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* ═══ G. CTA Banner ═══ */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <ScrollReveal>
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-teal-600 to-teal-500 p-8 md:p-12">
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />

            <div className="relative z-10 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Khám phá với Mixivivu
              </h2>
              <p className="text-teal-100 mb-6 max-w-lg mx-auto text-sm md:text-base">
                Tìm kiếm và đặt phòng du thuyền, khách sạn với giá tốt nhất. Trải nghiệm dịch vụ tư vấn chuyên nghiệp từ đội ngũ Mixivivu.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/du-thuyen">
                  <Button
                    size="lg"
                    className="bg-white text-teal-700 hover:bg-teal-50 font-semibold px-6 shadow-lg"
                  >
                    Xem du thuyền
                  </Button>
                </Link>
                <Link href="/khach-san">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-transparent border-white/40 text-white hover:bg-white/10 font-semibold px-6"
                  >
                    Xem khách sạn
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
