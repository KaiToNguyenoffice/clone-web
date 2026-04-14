"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import CruiseForm from "@/components/admin/CruiseForm";
import type { Cruise } from "@/types";

export default function EditCruisePage() {
  const params = useParams<{ id: string }>();
  const [cruise, setCruise] = useState<Cruise | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCruise() {
      try {
        const res = await fetch(`/api/admin/cruises/${params.id}`);
        if (!res.ok) throw new Error("Not found");
        const data: Cruise = await res.json();
        setCruise(data);
      } catch {
        toast.error("Khong the tai thong tin du thuyen.");
      } finally {
        setLoading(false);
      }
    }
    fetchCruise();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600" />
      </div>
    );
  }

  if (!cruise) {
    return (
      <div className="py-24 text-center">
        <p className="text-gray-500">Khong tim thay du thuyen.</p>
      </div>
    );
  }

  return <CruiseForm mode="edit" initialData={cruise} />;
}
