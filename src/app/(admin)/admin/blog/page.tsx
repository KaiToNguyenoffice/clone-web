"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { BlogPost } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DataTable, { Column } from "@/components/admin/DataTable";

export default function BlogListPage() {
  const router = useRouter();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/blogs");
      if (!res.ok) throw new Error("Failed to fetch blogs");
      const data = await res.json();
      setBlogs(data);
    } catch {
      toast.error("Khong the tai danh sach bai viet");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const handleDelete = async (blog: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/admin/blogs/${blog.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Xoa bai viet thanh cong");
      fetchBlogs();
    } catch {
      toast.error("Khong the xoa bai viet");
    }
  };

  const handleEdit = (blog: Record<string, unknown>) => {
    router.push(`/admin/blog/${blog.id}/edit`);
  };

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "id",
      label: "ID",
    },
    {
      key: "title",
      label: "Tieu de",
      render: (value) => {
        const text = String(value ?? "");
        return (
          <span className="font-medium text-gray-900" title={text}>
            {text.length > 50 ? text.slice(0, 50) + "..." : text}
          </span>
        );
      },
    },
    {
      key: "category",
      label: "Danh muc",
      render: (value) => (
        <Badge variant="secondary">{String(value ?? "")}</Badge>
      ),
    },
    {
      key: "author",
      label: "Tac gia",
    },
    {
      key: "date",
      label: "Ngay dang",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quan ly Blog</h1>
          <p className="mt-1 text-sm text-gray-500">
            Quan ly cac bai viet tren blog
          </p>
        </div>
        <Link href="/admin/blog/new">
          <Button className="bg-teal-600 text-white hover:bg-teal-700">
            <Plus className="h-4 w-4" />
            Them bai viet
          </Button>
        </Link>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-white ring-1 ring-gray-200"
            />
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={blogs as unknown as Record<string, unknown>[]}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
