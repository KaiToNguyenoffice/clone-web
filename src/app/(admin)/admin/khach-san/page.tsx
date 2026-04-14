"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { Hotel } from "@/types";
import { Button } from "@/components/ui/button";
import DataTable, { Column } from "@/components/admin/DataTable";

export default function HotelListPage() {
  const router = useRouter();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHotels = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/hotels");
      if (!res.ok) throw new Error("Failed to fetch hotels");
      const data = await res.json();
      setHotels(data);
    } catch {
      toast.error("Không thể tải danh sách khách sạn");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const handleDelete = async (hotel: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Xóa khách sạn thành công");
      fetchHotels();
    } catch {
      toast.error("Không thể xóa khách sạn");
    }
  };

  const handleEdit = (hotel: Record<string, unknown>) => {
    router.push(`/admin/khach-san/${hotel.id}/edit`);
  };

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: "id",
      label: "ID",
    },
    {
      key: "name",
      label: "Tên",
      render: (value) => {
        const text = String(value ?? "");
        return (
          <span className="font-medium text-gray-900" title={text}>
            {text.length > 40 ? text.slice(0, 40) + "..." : text}
          </span>
        );
      },
    },
    {
      key: "location",
      label: "Vị trí",
    },
    {
      key: "stars",
      label: "Hạng sao",
      render: (value) => {
        const count = Number(value) || 0;
        return (
          <div className="flex items-center gap-0.5">
            {Array.from({ length: count }).map((_, i) => (
              <Star
                key={i}
                className="h-4 w-4 fill-yellow-400 text-yellow-400"
              />
            ))}
          </div>
        );
      },
    },
    {
      key: "priceDisplay",
      label: "Giá",
      render: (value) => (
        <span className="text-sm text-gray-700">
          {String(value ?? "")}
        </span>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý Khách sạn
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Quản lý các khách sạn trên hệ thống
          </p>
        </div>
        <Link href="/admin/khach-san/new">
          <Button className="bg-teal-600 text-white hover:bg-teal-700">
            <Plus className="h-4 w-4" />
            Thêm khách sạn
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
          data={hotels as unknown as Record<string, unknown>[]}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
