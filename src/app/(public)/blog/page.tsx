"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useMemo, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BlogPost } from "@/types";

const categories = ["Tất cả", "Du lịch", "Khách sạn", "Du thuyền"];

const PER_PAGE = 3;

export default function BlogPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetch("/api/blogs")
      .then((res) => res.json())
      // The endpoint returns an array on success and `{ error: ... }` on
      // failure. Guard so a server error doesn't leave `blogs` as an
      // object and crash `.slice()` / `.filter()` downstream.
      .then((data) => { setBlogs(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      activeCategory === "Tất cả"
        ? blogs
        : blogs.filter((p) => p.category === activeCategory),
    [activeCategory, blogs]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  // Reset to page 1 when category changes and current page exceeds new total
  const safePage = currentPage > totalPages ? 1 : currentPage;
  if (safePage !== currentPage) setCurrentPage(safePage);

  const paginatedPosts = useMemo(
    () => filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE),
    [filtered, safePage]
  );

  const startItem = (safePage - 1) * PER_PAGE + 1;
  const endItem = Math.min(safePage * PER_PAGE, filtered.length);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  /* Generate page numbers with ellipsis logic */
  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (safePage > 3) pages.push("...");
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 pt-10 pb-6">
        <h1 className="text-2xl md:text-4xl font-bold text-gray-900 leading-snug mb-3 max-w-lg">
          Hạ Long: Khám phá Sự đặc sắc và Cập nhật tin tức mới nhất
        </h1>
        <p className="text-sm text-muted-foreground max-w-lg mb-4">
          Hạ Long: Bí mật và Cuộc sống trong Vịnh - Khám phá và Cập nhật những
          tin tức hấp dẫn từ điểm đến tuyệt vời này.
        </p>
        {/* Decorative zigzag */}
        <div className="flex gap-0.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <svg key={i} width="12" height="8" viewBox="0 0 12 8">
              <path
                d="M0 4 L3 0 L6 4 L9 0 L12 4"
                stroke="#14b8a6"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          ))}
        </div>
      </section>

      {/* Category tabs */}
      <section className="max-w-7xl mx-auto px-4 mb-8">
        <div className="border-b border-gray-200">
          <div className="flex gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors ${
                  activeCategory === cat
                    ? "bg-gray-100 text-gray-900 border border-gray-200 border-b-white -mb-px"
                    : "text-muted-foreground hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog grid */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        {loading ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground">Đang tải...</p>
          </div>
        ) : paginatedPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group">
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:shadow-md transition-shadow h-full flex flex-col">
                  <div className="relative h-52 overflow-hidden">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-sm text-gray-900 leading-snug mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-4 line-clamp-2 flex-1">
                      {post.excerpt}
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      {post.date}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-lg font-semibold text-gray-400 mb-2">Không tìm thấy bài viết</p>
            <p className="text-sm text-muted-foreground">Không có bài viết nào trong danh mục này.</p>
          </div>
        )}
      </section>

      {/* Pagination */}
      {filtered.length > PER_PAGE && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Đang xem:{" "}
              <span className="inline-flex items-center justify-center px-2 h-7 border border-gray-200 rounded text-xs font-medium text-gray-900">
                {startItem}–{endItem}
              </span>{" "}
              của <strong>{filtered.length}</strong>
            </p>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className={`flex items-center gap-1 px-3 h-9 rounded-lg border border-gray-200 text-sm transition-colors ${
                  safePage === 1
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-muted-foreground hover:bg-gray-50"
                }`}
              >
                <ChevronLeft size={14} />
                Trước
              </button>

              {getPageNumbers().map((page, idx) =>
                page === "..." ? (
                  <span key={`ellipsis-${idx}`} className="px-1 text-muted-foreground">
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      page === safePage
                        ? "bg-teal-600 text-white"
                        : "border border-gray-200 text-muted-foreground hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className={`flex items-center gap-1 px-3 h-9 rounded-lg border border-gray-200 text-sm transition-colors ${
                  safePage === totalPages
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-muted-foreground hover:bg-gray-50"
                }`}
              >
                Tiếp
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
