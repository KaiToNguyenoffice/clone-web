"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X, ArrowLeft, Save } from "lucide-react";
import ItineraryEditor from "@/components/admin/ItineraryEditor";
import RoomEditor from "@/components/admin/RoomEditor";
import ImageUpload from "@/components/admin/ImageUpload";
import GalleryUpload from "@/components/admin/GalleryUpload";
import type { Cruise, Room, Review } from "@/types";
import Link from "next/link";

interface CruiseFormProps {
  initialData?: Cruise;
  mode: "create" | "edit";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d")
    .replace(/\u0110/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CruiseForm({ initialData, mode }: CruiseFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  // -- Form state --
  const [name, setName] = useState(initialData?.name ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [image, setImage] = useState(initialData?.image ?? "");
  const [gallery, setGallery] = useState<string[]>(
    initialData?.gallery ?? [""]
  );
  const [rating, setRating] = useState(initialData?.rating ?? 5);
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [launchYear, setLaunchYear] = useState(
    initialData?.launchYear ?? new Date().getFullYear()
  );
  const [hullType, setHullType] = useState(initialData?.hullType ?? "");
  const [cabins, setCabins] = useState(initialData?.cabins ?? 0);
  const [stars, setStars] = useState(initialData?.stars ?? 5);
  const [amenities, setAmenities] = useState<string[]>(
    initialData?.amenities ?? []
  );
  const [amenityInput, setAmenityInput] = useState("");
  const [price, setPrice] = useState(initialData?.price ?? 0);
  const [priceDisplay, setPriceDisplay] = useState(
    initialData?.priceDisplay ?? ""
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [highlights, setHighlights] = useState<string[]>(
    initialData?.highlights ?? [""]
  );
  const [operator, setOperator] = useState(initialData?.operator ?? "");
  const [route, setRoute] = useState(initialData?.route ?? "");
  const [itinerary, setItinerary] = useState<
    { title: string; details: string }[]
  >(initialData?.itinerary ?? []);
  const [rooms, setRooms] = useState<Room[]>(initialData?.rooms ?? []);
  const [reviews] = useState<Review[]>(initialData?.reviews ?? []);

  // Auto-generate slug from name
  useEffect(() => {
    if (mode === "create" || !initialData?.slug) {
      setSlug(slugify(name));
    }
  }, [name, mode, initialData?.slug]);

  // -- Gallery helpers --
  const addGalleryItem = () => setGallery([...gallery, ""]);
  const removeGalleryItem = (i: number) =>
    setGallery(gallery.filter((_, idx) => idx !== i));
  const updateGalleryItem = (i: number, val: string) =>
    setGallery(gallery.map((item, idx) => (idx === i ? val : item)));

  // -- Highlights helpers --
  const addHighlight = () => setHighlights([...highlights, ""]);
  const removeHighlight = (i: number) =>
    setHighlights(highlights.filter((_, idx) => idx !== i));
  const updateHighlight = (i: number, val: string) =>
    setHighlights(highlights.map((item, idx) => (idx === i ? val : item)));

  // -- Amenities helpers --
  const addAmenity = () => {
    const val = amenityInput.trim();
    if (val && !amenities.includes(val)) {
      setAmenities([...amenities, val]);
    }
    setAmenityInput("");
  };
  const removeAmenity = (i: number) =>
    setAmenities(amenities.filter((_, idx) => idx !== i));

  // -- Submit --
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload: Omit<Cruise, "id"> & { id?: number } = {
      name,
      slug,
      image,
      gallery: gallery.filter((g) => g.trim() !== ""),
      rating,
      reviews,
      location,
      launchYear,
      hullType,
      cabins,
      stars,
      amenities,
      price,
      priceDisplay,
      description,
      highlights: highlights.filter((h) => h.trim() !== ""),
      itinerary,
      rooms,
      operator,
      route,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/cruises"
          : `/api/admin/cruises/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      toast.success(
        mode === "create"
          ? "Tao du thuyen thanh cong!"
          : "Cap nhat du thuyen thanh cong!"
      );
      router.push("/admin/du-thuyen");
    } catch {
      toast.error("Co loi xay ra. Vui long thu lai.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/du-thuyen"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            {mode === "create" ? "Them du thuyen moi" : "Chinh sua du thuyen"}
          </h1>
        </div>
        <Button
          type="submit"
          disabled={saving}
          className="bg-teal-600 text-white hover:bg-teal-700"
        >
          <Save className="mr-1.5 h-4 w-4" />
          {saving ? "Dang luu..." : "Luu"}
        </Button>
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column - main info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Basic info card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Thong tin co ban
            </h2>
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5">Ten du thuyen</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Heritage Binh Chuan Cat Ba"
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5">Slug</Label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="heritage-binh-chuan-cat-ba"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Tu dong tao tu ten. Co the chinh sua thu cong.
                </p>
              </div>
              <div>
                <Label className="mb-1.5">Mo ta</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mo ta chi tiet ve du thuyen..."
                  rows={4}
                />
              </div>
            </div>
          </div>

          {/* Images card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Hình ảnh
            </h2>
            <div className="space-y-6">
              <ImageUpload
                value={image}
                onChange={setImage}
                label="Hình ảnh chính"
              />
              <GalleryUpload
                value={gallery.filter((g) => g.trim() !== "")}
                onChange={setGallery}
                label="Thư viện ảnh"
                max={10}
              />
            </div>
          </div>

          {/* Highlights card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Diem noi bat
            </h2>
            <div className="space-y-2">
              {highlights.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={h}
                    onChange={(e) => updateHighlight(i, e.target.value)}
                    placeholder="Diem noi bat..."
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeHighlight(i)}
                  >
                    <X className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="border-dashed border-teal-300 text-teal-600 hover:bg-teal-50"
                onClick={addHighlight}
              >
                <Plus className="mr-1 h-3 w-3" />
                Thêm điểm nổi bật
              </Button>
            </div>
          </div>

          {/* Amenities card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Tiện ích
            </h2>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {amenities.map((a, i) => (
                <Badge
                  key={i}
                  variant="secondary"
                  className="gap-1 bg-teal-100 text-teal-700"
                >
                  {a}
                  <button
                    type="button"
                    onClick={() => removeAmenity(i)}
                    className="ml-0.5 rounded-full hover:bg-teal-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={amenityInput}
                onChange={(e) => setAmenityInput(e.target.value)}
                placeholder="Nhập tiện ích và nhấn Enter..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addAmenity();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={addAmenity}
              >
                Them
              </Button>
            </div>
          </div>

          {/* Itinerary card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Lịch trình
            </h2>
            <ItineraryEditor itinerary={itinerary} onChange={setItinerary} />
          </div>

          {/* Rooms card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Phòng
            </h2>
            <RoomEditor rooms={rooms} onChange={setRooms} />
          </div>

          {/* Reviews (read-only) */}
          {reviews.length > 0 && (
            <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Đánh giá ({reviews.length})
              </h2>
              <div className="space-y-3">
                {reviews.map((review, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">
                        {review.author}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {review.date}
                        </span>
                        <span className="rounded bg-teal-100 px-1.5 py-0.5 text-xs font-medium text-teal-700">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{review.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column - metadata */}
        <div className="space-y-6">
          {/* Details card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Chi tiết
            </h2>
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5">Vị trí</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Vịnh Hạ Long"
                />
              </div>
              <div>
                <Label className="mb-1.5">Tuyến</Label>
                <Input
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="Hạ Long - Lạn Hạ"
                />
              </div>
              <div>
                <Label className="mb-1.5">Đơn vị vận hành</Label>
                <Input
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  placeholder="Heritage Cruises"
                />
              </div>
              <div>
                <Label className="mb-1.5">Năm hạ thủy</Label>
                <Input
                  type="number"
                  value={launchYear}
                  onChange={(e) => setLaunchYear(Number(e.target.value))}
                  min={1900}
                  max={2100}
                />
              </div>
              <div>
                <Label className="mb-1.5">Loại vỏ tàu</Label>
                <Input
                  value={hullType}
                  onChange={(e) => setHullType(e.target.value)}
                  placeholder="Tàu vỏ Kim loại"
                />
              </div>
            </div>
          </div>

          {/* Rating & pricing card */}
          <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Xếp hạng & Giá
            </h2>
            <div className="space-y-4">
              <div>
                <Label className="mb-1.5">Số sao</Label>
                <Select
                  value={stars}
                  onValueChange={(val) => {
                    if (val !== null) setStars(val as number);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Chọn số sao" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={n}>
                        {n} sao
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5">Điểm đánh giá</Label>
                <Input
                  type="number"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  min={0}
                  max={5}
                  step={0.1}
                />
              </div>
              <div>
                <Label className="mb-1.5">Số phòng</Label>
                <Input
                  type="number"
                  value={cabins}
                  onChange={(e) => setCabins(Number(e.target.value))}
                  min={0}
                />
              </div>
              <div>
                <Label className="mb-1.5">Giá (VND)</Label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  min={0}
                />
              </div>
              <div>
                <Label className="mb-1.5">Giá hiển thị</Label>
                <Input
                  value={priceDisplay}
                  onChange={(e) => setPriceDisplay(e.target.value)}
                  placeholder="1.500.000 VND / khách"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
