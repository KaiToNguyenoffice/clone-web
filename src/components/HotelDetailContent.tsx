"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  MapPin,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Wifi,
  Car,
  Dumbbell,
  UtensilsCrossed,
  Coffee,
  Phone,
  Bath,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import BookingModal from "@/components/BookingModal";
import { Hotel, Room } from "@/types";

/* ─── Amenity icon mapping ─── */
function getAmenityIcon(amenity: string) {
  const lower = amenity.toLowerCase();
  if (lower.includes("wi-fi") || lower.includes("wifi")) return <Wifi size={16} className="text-teal-600" />;
  if (lower.includes("đỗ xe") || lower.includes("parking")) return <Car size={16} className="text-teal-600" />;
  if (lower.includes("gym") || lower.includes("thể dục") || lower.includes("fitness")) return <Dumbbell size={16} className="text-teal-600" />;
  if (lower.includes("nhà hàng") || lower.includes("ẩm thực") || lower.includes("buffet")) return <UtensilsCrossed size={16} className="text-teal-600" />;
  if (lower.includes("bar") || lower.includes("café") || lower.includes("coffee")) return <Coffee size={16} className="text-teal-600" />;
  if (lower.includes("lễ tân") || lower.includes("24/7") || lower.includes("phòng họp")) return <Phone size={16} className="text-teal-600" />;
  if (lower.includes("spa") || lower.includes("bể bơi") || lower.includes("pool") || lower.includes("bồn tắm")) return <Bath size={16} className="text-teal-600" />;
  return <Check size={16} className="text-teal-600" />;
}

/* ─── Avatar color pool ─── */
const avatarColors = [
  "bg-teal-600",
  "bg-blue-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-indigo-500",
  "bg-emerald-500",
];

function getInitials(name: string) {
  const parts = name.split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/* ─── Main component ─── */
export default function HotelDetailContent({
  hotel,
  relatedHotels,
}: {
  hotel: Hotel;
  relatedHotels: Hotel[];
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "rooms" | "reviews">("overview");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const allImages = hotel.gallery.length > 0 ? hotel.gallery : [hotel.image];

  const openLightbox = (idx: number) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const prevImage = () => setLightboxIndex((i) => (i === 0 ? allImages.length - 1 : i - 1));
  const nextImage = () => setLightboxIndex((i) => (i === allImages.length - 1 ? 0 : i + 1));

  const avgRating = hotel.reviews.length > 0
    ? (hotel.reviews.reduce((sum, r) => sum + r.rating, 0) / hotel.reviews.length).toFixed(1)
    : hotel.rating.toFixed(1);

  const tabs = [
    { key: "overview" as const, label: "Tổng quan" },
    { key: "rooms" as const, label: "Phòng & Hạng phòng" },
    { key: "reviews" as const, label: "Đánh giá" },
  ];

  return (
    <>
      {/* ─── Lightbox ─── */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={closeLightbox}>
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
          >
            <X size={20} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
          >
            <ChevronRight size={24} />
          </button>
          <div className="relative w-full max-w-4xl h-[70vh] mx-4" onClick={(e) => e.stopPropagation()}>
            <Image
              src={allImages[lightboxIndex]}
              alt={`${hotel.name} - ${lightboxIndex + 1}`}
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 900px"
            />
          </div>
          <div className="absolute bottom-6 text-white/70 text-sm">
            {lightboxIndex + 1} / {allImages.length}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 pt-6 pb-16">
        {/* ─── A. Breadcrumbs ─── */}
        <ScrollReveal>
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 flex-wrap">
            <Link href="/" className="hover:text-teal-600 transition-colors">Trang chủ</Link>
            <ChevronRight size={14} />
            <Link href="/khach-san" className="hover:text-teal-600 transition-colors">Khách sạn</Link>
            <ChevronRight size={14} />
            <span className="text-foreground font-medium line-clamp-1">{hotel.name}</span>
          </nav>
        </ScrollReveal>

        {/* ─── B. Image Gallery ─── */}
        <ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-8 rounded-2xl overflow-hidden">
            {/* Main image */}
            <div
              className="md:col-span-2 md:row-span-2 relative h-64 md:h-[400px] cursor-pointer group"
              onClick={() => openLightbox(0)}
            >
              <Image
                src={allImages[0]}
                alt={hotel.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </div>
            {/* Secondary images */}
            {allImages.slice(1, 5).map((img, i) => (
              <div
                key={i}
                className="relative h-32 md:h-[196px] cursor-pointer group hidden md:block"
                onClick={() => openLightbox(i + 1)}
              >
                <Image
                  src={img}
                  alt={`${hotel.name} - ${i + 2}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="25vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                {i === 3 && allImages.length > 5 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-semibold text-lg">
                    +{allImages.length - 5} ảnh
                  </div>
                )}
              </div>
            ))}
            {/* If only 1 image, fill the remaining grid with a placeholder */}
            {allImages.length === 1 && (
              <div className="relative h-32 md:h-[196px] md:col-span-2 md:row-span-2 hidden md:block bg-gray-100 rounded-lg" />
            )}
          </div>
        </ScrollReveal>

        {/* ─── C. Hotel Info Header ─── */}
        <ScrollReveal>
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 hero-reveal">
              {hotel.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              {/* Stars */}
              <div className="flex items-center gap-1">
                {Array.from({ length: hotel.stars }).map((_, i) => (
                  <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              {/* Rating */}
              <Badge className="bg-teal-600 text-white text-xs hover:bg-teal-600">
                <Star size={10} className="fill-white" /> {avgRating}
              </Badge>
              <span className="text-sm text-muted-foreground">
                ({hotel.reviews.length} đánh giá)
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1.5">
                <MapPin size={15} className="text-teal-500 shrink-0" />
                {hotel.address}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={15} className="text-teal-500 shrink-0" />
                Check-in: {hotel.checkIn} | Check-out: {hotel.checkOut}
              </span>
            </div>

            {/* Key amenities as badges */}
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.slice(0, 6).map((amenity) => (
                <Badge key={amenity} variant="secondary" className="text-xs font-normal gap-1 py-1 px-2.5">
                  {getAmenityIcon(amenity)}
                  {amenity}
                </Badge>
              ))}
              {hotel.amenities.length > 6 && (
                <Badge variant="secondary" className="text-xs font-normal py-1 px-2.5">
                  +{hotel.amenities.length - 6} khác
                </Badge>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* ─── D. Tab Navigation ─── */}
        <div className="border-b border-border mb-8 sticky top-16 bg-white z-20">
          <nav className="flex gap-0 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? "border-teal-600 text-teal-600"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* ─── E. Overview Tab ─── */}
        {activeTab === "overview" && (
          <div>
            {/* Description */}
            <ScrollReveal>
              <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Giới thiệu</h2>
                <p className="text-muted-foreground leading-relaxed">{hotel.description}</p>
              </div>
            </ScrollReveal>

            {/* Highlights */}
            <ScrollReveal>
              <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Điểm nổi bật</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hotel.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-teal-50/50">
                      <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={14} className="text-teal-600" />
                      </div>
                      <span className="text-sm text-gray-700">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Full amenities grid */}
            <ScrollReveal>
              <div className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Tiện ích & Dịch vụ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {hotel.amenities.map((amenity, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg ring-1 ring-border">
                      {getAmenityIcon(amenity)}
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        )}

        {/* ─── F. Rooms Tab ─── */}
        {activeTab === "rooms" && (
          <div>
            <ScrollReveal>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Phòng & Hạng phòng</h2>
            </ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotel.rooms.map((room, i) => (
                <ScrollReveal key={i} delay={i * 100}>
                  <div className="bg-white rounded-xl ring-1 ring-border overflow-hidden card-hover flex flex-col">
                    <div className="relative h-48">
                      <Image
                        src={room.image}
                        alt={room.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-foreground mb-2">{room.name}</h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Bath size={13} className="text-teal-500" />
                          {room.size}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users size={13} className="text-teal-500" />
                          {room.maxGuests} khách
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {room.features.map((f, fi) => (
                          <Badge key={fi} variant="secondary" className="text-[11px] font-normal">
                            {f}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <span className="text-teal-700 font-bold text-lg">{room.priceDisplay}d</span>
                          <span className="text-xs text-muted-foreground"> / đêm</span>
                        </div>
                        <Button
                          className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-5 btn-ripple text-xs"
                          onClick={() => {
                            setSelectedRoom(room);
                            setBookingOpen(true);
                          }}
                        >
                          Đặt phòng
                        </Button>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}

        {/* ─── G. Reviews Tab ─── */}
        {activeTab === "reviews" && (
          <div>
            {/* Overall rating card */}
            <ScrollReveal>
              <div className="bg-teal-50/50 rounded-2xl p-6 md:p-8 mb-8 flex flex-col sm:flex-row items-center gap-6">
                <div className="text-center shrink-0">
                  <div className="text-4xl font-bold text-teal-600 mb-1">
                    <AnimatedCounter end={parseFloat(avgRating) * 10} suffix="" duration={1200} />
                  </div>
                  <p className="text-xs text-muted-foreground -mt-1">/ 50</p>
                  <div className="flex items-center gap-0.5 mt-2 justify-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={
                          i < Math.round(parseFloat(avgRating))
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{hotel.reviews.length} đánh giá</p>
                </div>
                <div className="flex-1 w-full">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = hotel.reviews.filter((r) => r.rating === star).length;
                    const pct = hotel.reviews.length > 0 ? (count / hotel.reviews.length) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs text-muted-foreground w-6 text-right">{star}</span>
                        <Star size={12} className="fill-yellow-400 text-yellow-400 shrink-0" />
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-500 rounded-full transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-8">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>

            {/* Individual reviews */}
            <div className="space-y-4">
              {hotel.reviews.map((review, i) => (
                <ScrollReveal key={i} delay={i * 80}>
                  <div className="bg-white rounded-xl ring-1 ring-border p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                          avatarColors[i % avatarColors.length]
                        }`}
                      >
                        {getInitials(review.author)}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900">{review.author}</p>
                        <p className="text-xs text-muted-foreground">{review.date}</p>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star
                            key={si}
                            size={13}
                            className={
                              si < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{review.content}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}

        {/* ─── H. Related Hotels ─── */}
        <section className="mt-16">
          <ScrollReveal>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">Khách sạn tương tự</h2>
          </ScrollReveal>
          <ScrollReveal stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedHotels.map((rh) => (
              <Link
                key={rh.id}
                href={`/khach-san/${rh.slug}`}
                className="group block"
              >
                <div className="bg-white rounded-xl ring-1 ring-border overflow-hidden card-hover">
                  <div className="relative h-48">
                    <Image
                      src={rh.image}
                      alt={rh.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <span className="absolute top-3 left-3 bg-white/90 text-teal-700 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                      {rh.stars} <Star size={10} className="fill-yellow-400 text-yellow-400" /> sao
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground mb-1 group-hover:text-teal-600 transition-colors line-clamp-1">
                      {rh.name}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                      <MapPin size={12} className="text-teal-500 shrink-0" />
                      <span className="line-clamp-1">{rh.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        từ <strong className="text-teal-600 text-sm">{rh.priceDisplay}d</strong>/đêm
                      </span>
                      <span className="text-xs text-teal-600 font-medium group-hover:underline">
                        Xem chi tiết
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </ScrollReveal>
        </section>
      </div>

      {/* Booking Modal */}
      {selectedRoom && (
        <BookingModal
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          type="hotel"
          serviceId={hotel.id}
          serviceName={hotel.name}
          serviceSlug={hotel.slug}
          serviceLocation={hotel.location}
          room={selectedRoom}
        />
      )}
    </>
  );
}
