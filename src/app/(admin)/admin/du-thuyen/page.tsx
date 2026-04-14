"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable, { type Column } from "@/components/admin/DataTable";
import type { Cruise } from "@/types";

const columns: Column<Record<string, unknown>>[] = [
  { key: "id", label: "ID" },
  {
    key: "name",
    label: "Tên",
    render: (_, row) => (
      <span className="font-medium text-gray-900">
        {row.name as string}
      </span>
    ),
  },
  { key: "location", label: "Vị trí" },
  {
    key: "stars",
    label: "Số sao",
    render: (val) => (
      <span className="rounded bg-teal-100 px-1.5 py-0.5 text-xs font-medium text-teal-700">
        {String(val)} sao
      </span>
    ),
  },
  { key: "cabins", label: "Số phòng" },
  {
    key: "priceDisplay",
    label: "Giá",
    render: (val) => (
      <span className="text-sm text-gray-700">{String(val)}</span>
    ),
  },
];

export default function CruiseListPage() {
  const router = useRouter();
  const [cruises, setCruises] = useState<Cruise[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCruises = async () => {
    try {
      const res = await fetch("/api/admin/cruises");
      if (!res.ok) throw new Error("Failed to fetch");
      const data: Cruise[] = await res.json();
      setCruises(data);
    } catch {
      toast.error("Không thể tải danh sách du thuyền.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCruises();
  }, []);

  const handleEdit = (item: Record<string, unknown>) => {
    router.push(`/admin/du-thuyen/${item.id}/edit`);
  };

  const handleDelete = async (item: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/admin/cruises/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Xóa du thuyền thành công!");
      fetchCruises();
    } catch {
      toast.error("Không thể xóa du thuyền.");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý Du thuyền
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {cruises.length} du thuyền
          </p>
        </div>
        <Link href="/admin/du-thuyen/new">
          <Button className="bg-teal-600 text-white hover:bg-teal-700">
            <Plus className="mr-1.5 h-4 w-4" />
            Thêm du thuyền
          </Button>
        </Link>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={cruises as unknown as Record<string, unknown>[]}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
