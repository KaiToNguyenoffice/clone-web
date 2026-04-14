"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { BlogPost } from "@/types";
import { Button } from "@/components/ui/button";
import BlogForm from "@/components/admin/BlogForm";

export default function BlogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchBlog() {
      try {
        const res = await fetch(`/api/admin/blogs/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setBlog(data);
      } catch {
        setError(true);
        toast.error("Khong tim thay bai viet");
      } finally {
        setLoading(false);
      }
    }
    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link href="/admin/blog">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Chinh sua bai viet
            </h1>
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-xl bg-white ring-1 ring-gray-200" />
          <div className="h-48 animate-pulse rounded-xl bg-white ring-1 ring-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link href="/admin/blog">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Chinh sua bai viet
            </h1>
          </div>
        </div>
        <div className="rounded-xl bg-white p-8 text-center ring-1 ring-gray-200">
          <p className="text-gray-500">
            Khong tim thay bai viet voi ID: {id}
          </p>
          <Link href="/admin/blog">
            <Button variant="outline" className="mt-4">
              Quay lai danh sach
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Chinh sua bai viet
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {blog.title}
          </p>
        </div>
      </div>

      {/* Form */}
      <BlogForm mode="edit" initialData={blog} />
    </div>
  );
}
