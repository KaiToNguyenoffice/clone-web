"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Hotel } from "@/types";
import { Button } from "@/components/ui/button";
import HotelForm from "@/components/admin/HotelForm";

export default function HotelEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchHotel() {
      try {
        const res = await fetch(`/api/admin/hotels/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setHotel(data);
      } catch {
        setError(true);
        toast.error("Khong tim thay khach san");
      } finally {
        setLoading(false);
      }
    }
    fetchHotel();
  }, [id]);

  if (loading) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link href="/admin/khach-san">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Chinh sua khach san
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

  if (error || !hotel) {
    return (
      <div>
        <div className="mb-6 flex items-center gap-4">
          <Link href="/admin/khach-san">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Chinh sua khach san
            </h1>
          </div>
        </div>
        <div className="rounded-xl bg-white p-8 text-center ring-1 ring-gray-200">
          <p className="text-gray-500">
            Khong tim thay khach san voi ID: {id}
          </p>
          <Link href="/admin/khach-san">
            <Button variant="outline" className="mt-4">
              Quay lai danh sach
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <HotelForm mode="edit" initialData={hotel} />;
}
