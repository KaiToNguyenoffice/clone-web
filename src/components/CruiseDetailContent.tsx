"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cruise, Room } from "@/types";
import ScrollReveal from "@/components/ScrollReveal";
import BookingModal from "@/components/BookingModal";
import AnimatedCounter from "@/components/AnimatedCounter";
import {
  Star,
  MapPin,
  Anchor,
  Users,
  ChevronLeft,
  ChevronRight,
  Check,
  Calendar,
  Ship,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ---------- helpers ---------- */

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={
            i < Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-300"
          }
        />
      ))}
    </span>
  );
}

/* ---------- sub-components ---------- */

function Breadcrumbs({ name }: { name: string }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground flex-wrap">
      <Link href="/" className="text-teal-600 hover:underline">
        Trang chủ
      </Link>
      <span>/</span>
      <Link href="/du-thuyen" className="text-teal-600 hover:underline">
        Du thuyền
      </Link>
      <span>/</span>
      <span className="text-foreground line-clamp-1">{name}</span>
    </nav>
  );
}

function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: string[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 text-white/80 hover:text-white z-10"
        onClick={onClose}
        aria-label="Close"
      >
        <X size={28} />
      </button>

      <button
        className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 bg-black/40 rounded-full p-2"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous"
      >
        <ChevronLeft size={28} />
      </button>

      <div
        className="relative w-[90vw] h-[80vh] max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={images[index]}
          alt={`Image ${index + 1}`}
          fill
          className="object-contain"
          sizes="90vw"
          priority
        />
      </div>

      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 bg-black/40 rounded-full p-2"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next"
      >
        <ChevronRight size={28} />
      </button>

      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/90 text-sm bg-black/50 px-3 py-1 rounded-full">
        {index + 1} / {images.length}
      </span>
    </div>
  );
}

/* ---------- main component ---------- */

export default function CruiseDetailContent({
  cruise,
  relatedCruises,
}: {
  cruise: Cruise;
  relatedCruises: Cruise[];
}) {

  const [selectedImage, setSelectedImage] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const overviewRef = useRef<HTMLDivElement>(null);
  const roomsRef = useRef<HTMLDivElement>(null);
  const itineraryRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: "overview", label: "Tổng quan", ref: overviewRef },
    { id: "rooms", label: "Phòng & Suite", ref: roomsRef },
    { id: "itinerary", label: "Lịch trình", ref: itineraryRef },
    { id: "reviews", label: "Đánh giá", ref: reviewsRef },
  ];

  const scrollToSection = useCallback(
    (id: string) => {
      setActiveTab(id);
      const tab = tabs.find((t) => t.id === id);
      tab?.ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [tabs]
  );

  const gallery = cruise.gallery.length > 0 ? cruise.gallery : [cruise.image];

  const handlePrev = useCallback(
    () => setSelectedImage((p) => (p === 0 ? gallery.length - 1 : p - 1)),
    [gallery.length]
  );
  const handleNext = useCallback(
    () => setSelectedImage((p) => (p === gallery.length - 1 ? 0 : p + 1)),
    [gallery.length]
  );

  const avgRating =
    cruise.reviews.length > 0
      ? cruise.reviews.reduce((s, r) => s + r.rating, 0) / cruise.reviews.length
      : 0;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* --- Breadcrumbs --- */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-2">
        <Breadcrumbs name={cruise.name} />
      </div>

      {/* --- Image Gallery --- */}
      <section className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2 rounded-2xl overflow-hidden">
          {/* Main image */}
          <div
            className="md:col-span-3 relative h-72 md:h-[420px] cursor-pointer group"
            onClick={() => {
              setSelectedImage(0);
              setShowLightbox(true);
            }}
          >
            <Image
              src={gallery[0]}
              alt={cruise.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width:768px) 100vw, 60vw"
              priority
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          </div>

          {/* Smaller images grid */}
          <div className="md:col-span-2 grid grid-cols-2 gap-2">
            {gallery.slice(1, 5).map((img, i) => (
              <div
                key={i}
                className="relative h-36 md:h-[206px] cursor-pointer group"
                onClick={() => {
                  setSelectedImage(i + 1);
                  setShowLightbox(true);
                }}
              >
                <Image
                  src={img}
                  alt={`${cruise.name} ${i + 2}`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width:768px) 50vw, 20vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                {/* Show "+N" overlay on last visible tile when more images exist */}
                {i === 3 && gallery.length > 5 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xl font-semibold">
                    +{gallery.length - 5}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {showLightbox && (
        <Lightbox
          images={gallery}
          index={selectedImage}
          onClose={() => setShowLightbox(false)}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}

      {/* --- Info Header --- */}
      <section className="max-w-7xl mx-auto px-4 pb-6">
        <ScrollReveal>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            {cruise.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
            <span className="inline-flex items-center gap-1.5">
              <StarRating rating={avgRating} />
              <span className="font-semibold text-sm">{avgRating.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">
                ({cruise.reviews.length} đánh giá)
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin size={14} /> {cruise.location}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs font-normal gap-1">
              <Calendar size={12} /> Hạ thủy {cruise.launchYear}
            </Badge>
            <Badge variant="secondary" className="text-xs font-normal gap-1">
              <Ship size={12} /> {cruise.hullType}
            </Badge>
            <Badge variant="secondary" className="text-xs font-normal gap-1">
              <Anchor size={12} /> {cruise.cabins} phòng
            </Badge>
            <Badge variant="secondary" className="text-xs font-normal gap-1">
              <Users size={12} /> {cruise.operator}
            </Badge>
          </div>
        </ScrollReveal>
      </section>

      {/* --- Tab Navigation --- */}
      <div className="sticky top-0 z-30 bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => scrollToSection(tab.id)}
              className={`py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-teal-600 text-teal-600"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* --- Overview --- */}
      <section ref={overviewRef} className="scroll-mt-14 max-w-7xl mx-auto px-4 py-10">
        <ScrollReveal>
          <h2 className="text-xl font-bold mb-4">Tổng quan</h2>
          <p className="text-muted-foreground leading-relaxed mb-6">
            {cruise.description}
          </p>

          {cruise.highlights.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Điểm nổi bật</h3>
              <ul className="space-y-2">
                {cruise.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check size={16} className="text-teal-600 mt-0.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {cruise.amenities.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Tiện ích</h3>
              <div className="flex flex-wrap gap-2">
                {cruise.amenities.map((a) => (
                  <Badge key={a} variant="outline" className="text-xs font-normal">
                    {a}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* --- Rooms --- */}
      <section ref={roomsRef} className="scroll-mt-14 max-w-7xl mx-auto px-4 py-10 border-t border-border">
        <ScrollReveal>
          <h2 className="text-xl font-bold mb-6">Phong & Suite</h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {cruise.rooms.map((room, i) => (
            <ScrollReveal key={room.name} delay={i * 100}>
              <div className="bg-white rounded-2xl ring-1 ring-border overflow-hidden shadow-sm card-hover">
                <div className="relative h-52">
                  <Image
                    src={room.image}
                    alt={room.name}
                    fill
                    className="object-cover"
                    sizes="(max-width:1024px) 100vw, 50vw"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-2">{room.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <span>{room.size}</span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={14} /> Tối đa {room.maxGuests} khách
                    </span>
                  </div>

                  <ul className="space-y-1.5 mb-4">
                    {room.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check size={14} className="text-teal-600 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div>
                      <span className="text-teal-700 font-bold text-lg">
                        {room.priceDisplay}d
                      </span>
                      <span className="text-sm text-muted-foreground"> / khách</span>
                    </div>
                    <Button
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-6 btn-ripple"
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
      </section>

      {/* --- Itinerary --- */}
      <section ref={itineraryRef} className="scroll-mt-14 max-w-7xl mx-auto px-4 py-10 border-t border-border">
        <ScrollReveal>
          <h2 className="text-xl font-bold mb-6">Lịch trình</h2>
        </ScrollReveal>

        <div className="relative pl-8">
          {/* Vertical line */}
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-teal-200" />

          <div className="space-y-8">
            {cruise.itinerary.map((day, i) => (
              <ScrollReveal key={i} delay={i * 120}>
                <div className="relative">
                  {/* Circle dot */}
                  <div className="absolute -left-8 top-1.5 w-5 h-5 rounded-full bg-teal-600 border-4 border-teal-100" />

                  <h3 className="font-bold text-base mb-2">{day.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {day.details}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* --- Reviews --- */}
      <section ref={reviewsRef} className="scroll-mt-14 max-w-7xl mx-auto px-4 py-10 border-t border-border">
        <ScrollReveal>
          <h2 className="text-xl font-bold mb-6">Đánh giá</h2>

          {/* Summary */}
          <div className="flex items-center gap-4 mb-8 bg-white rounded-2xl p-6 ring-1 ring-border shadow-sm">
            <div className="text-center">
              <span className="block text-4xl font-bold text-teal-700">
                <AnimatedCounter end={parseFloat(avgRating.toFixed(1)) * 10} suffix="" />
              </span>
              <span className="text-xs text-muted-foreground">/ 50</span>
            </div>
            <div>
              <StarRating rating={avgRating} size={20} />
              <p className="text-sm text-muted-foreground mt-1">
                {cruise.reviews.length} đánh giá
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Individual reviews */}
        <div className="space-y-4">
          {cruise.reviews.map((review, i) => (
            <ScrollReveal key={i} delay={i * 80}>
              <div className="bg-white rounded-2xl p-5 ring-1 ring-border shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm shrink-0">
                    {review.author.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{review.author}</p>
                    <p className="text-xs text-muted-foreground">{review.date}</p>
                  </div>
                  <StarRating rating={review.rating} size={14} />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {review.content}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* --- Related Cruises --- */}
      <section className="max-w-7xl mx-auto px-4 py-10 border-t border-border">
        <ScrollReveal>
          <h2 className="text-xl font-bold mb-6">Du thuyền tương tự</h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedCruises.map((rc, i) => (
            <ScrollReveal key={rc.id} delay={i * 100}>
              <Link
                href={`/du-thuyen/${rc.slug}`}
                className="block bg-white rounded-2xl ring-1 ring-border overflow-hidden shadow-sm card-hover"
              >
                <div className="relative h-48">
                  <Image
                    src={rc.image}
                    alt={rc.name}
                    fill
                    className="object-cover"
                    sizes="(max-width:768px) 100vw, 33vw"
                  />
                  <Badge className="absolute top-3 left-3 bg-teal-600/90 text-white text-[10px] hover:bg-teal-600">
                    <Star size={10} className="fill-white" />{" "}
                    {rc.rating.toFixed(1)}
                  </Badge>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-sm mb-1 line-clamp-1">{rc.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                    <MapPin size={12} /> {rc.location}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-teal-700 font-bold text-sm">
                      {rc.priceDisplay}d
                    </span>
                    <span className="text-teal-600 text-xs font-medium hover:underline">
                      Xem chi tiết
                    </span>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Bottom spacer */}
      <div className="h-8" />

      {/* Booking Modal */}
      {selectedRoom && (
        <BookingModal
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          type="cruise"
          serviceId={cruise.id}
          serviceName={cruise.name}
          serviceSlug={cruise.slug}
          serviceLocation={cruise.location}
          room={selectedRoom}
        />
      )}
    </div>
  );
}
