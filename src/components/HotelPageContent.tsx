"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Search, MapPin, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, Star, Quote, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import { Hotel } from "@/types";

/* ─── Data ─── */
const locationOptions = ["Tất cả địa điểm", "Hạ Long", "Quy Nhơn", "Đà Nẵng", "Nha Trang", "Phú Quốc"];
const priceOptions = ["Tất cả mức giá", "Dưới 1.5 triệu", "1.5 - 2.5 triệu", "Trên 2.5 triệu"];
const starOptions = [3, 4, 5];
const amenityOptions = [
  "Hồ bơi", "Spa", "Phòng gym", "Nhà hàng", "Quầy bar",
  "Wi-Fi miễn phí", "Bãi đỗ xe", "Lễ tân 24h", "Dịch vụ phòng",
  "Bãi biển riêng", "Sân golf", "Phòng hội nghị",
  "Xe đưa đón sân bay", "Bồn tắm", "Ban công",
];

const destinations = [
  { name: "Ninh Bình", count: 12, image: "/images/destinations/ninh-binh.webp" },
  { name: "Đà Nẵng", count: 48, image: "/images/destinations/da-nang.webp" },
  { name: "Nha Trang", count: 35, image: "/images/destinations/nha-trang.webp" },
  { name: "Phú Quốc", count: 27, image: "/images/destinations/phu-quoc.webp" },
  { name: "Hạ Long", count: 19, image: "/images/destinations/ha-long.webp" },
];

const hotelPartners = ["STELLAR", "IHG", "Marriott", "Hilton", "Wyndham", "Accor", "Hyatt", "Radisson", "Best Western", "Mövenpick"];

const blogPosts = [
  { title: "Top 10 khách sạn view biển đẹp nhất Đà Nẵng 2026", date: "15 tháng 3, 2026", image: "/images/blog-1-new.webp", category: "Khách sạn" },
  { title: "Kinh nghiệm đặt phòng khách sạn Phú Quốc mùa cao điểm", date: "8 tháng 3, 2026", image: "/images/blog-2-new.webp", category: "Mẹo du lịch" },
  { title: "Khám phá những resort 5 sao sang trọng tại Nha Trang", date: "1 tháng 3, 2026", image: "/images/blog-3-new.webp", category: "Review" },
];

/* ─── Component ─── */
export default function HotelPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [allHotels, setAllHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "Tất cả địa điểm");
  const [priceRange, setPriceRange] = useState(searchParams.get("price") || "Tất cả mức giá");
  const [selectedStars, setSelectedStars] = useState<number[]>(() => {
    const s = searchParams.get("stars");
    return s ? s.split(",").map(Number).filter(Boolean) : [];
  });
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(() => {
    const a = searchParams.get("amenities");
    return a ? a.split(",").filter(Boolean) : [];
  });
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "none");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    fetch("/api/hotels")
      .then((res) => res.json())
      // The endpoint returns an array on success and `{ error: ... }` on
      // failure. Guard so a server error doesn't leave `allHotels` as an
      // object and crash `[...allHotels]` / `.filter()` downstream.
      .then((data) => { setAllHotels(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (location !== "Tất cả địa điểm") params.set("location", location);
    if (priceRange !== "Tất cả mức giá") params.set("price", priceRange);
    if (selectedStars.length > 0) params.set("stars", selectedStars.join(","));
    if (selectedAmenities.length > 0) params.set("amenities", selectedAmenities.join(","));
    if (sortBy !== "none") params.set("sort", sortBy);
    const qs = params.toString();
    router.replace(qs ? `?${qs}` : "/khach-san", { scroll: false });
  }, [search, location, priceRange, selectedStars, selectedAmenities, sortBy, router]);

  const toggleStar = (s: number) => {
    setSelectedStars((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
    setCurrentPage(1);
  };

  const toggleAmenity = (a: string) => {
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
    setCurrentPage(1);
  };

  const filtered = useMemo(() => {
    let list = [...allHotels];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((h) => h.name.toLowerCase().includes(q));
    }
    if (location !== "Tất cả địa điểm") {
      list = list.filter((h) => h.location.toLowerCase().includes(location.toLowerCase()));
    }
    if (priceRange === "Dưới 1.5 triệu") list = list.filter((h) => h.price < 1500000);
    else if (priceRange === "1.5 - 2.5 triệu") list = list.filter((h) => h.price >= 1500000 && h.price <= 2500000);
    else if (priceRange === "Trên 2.5 triệu") list = list.filter((h) => h.price > 2500000);
    if (selectedStars.length > 0) {
      list = list.filter((h) => selectedStars.includes(h.stars));
    }
    if (selectedAmenities.length > 0) {
      list = list.filter((h) => selectedAmenities.every((a) => h.amenities.includes(a)));
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [search, location, priceRange, selectedStars, selectedAmenities, sortBy, allHotels]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  const activeFilterCount = selectedStars.length + selectedAmenities.length;
  const hasFilters = search.trim() !== "" || location !== "Tất cả địa điểm" || priceRange !== "Tất cả mức giá" || activeFilterCount > 0;

  const resetFilters = () => {
    setSearch("");
    setLocation("Tất cả địa điểm");
    setPriceRange("Tất cả mức giá");
    setSelectedStars([]);
    setSelectedAmenities([]);
    setSortBy("none");
    setCurrentPage(1);
  };

  return (
    <>
      {/* ── Search Hero ── */}
      <section className="relative">
        <div className="relative z-0 w-full max-w-5xl mx-auto overflow-hidden rounded-b-3xl">
          <video autoPlay loop muted playsInline preload="metadata" poster="/images/hotel-video-poster.webp" className="w-full h-auto object-cover">
            <source src="/images/hotel-video.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 -mt-14 md:-mt-20">
          <div className="bg-white rounded-2xl shadow-lg px-6 py-8 md:px-10 md:py-10 text-center">
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 hero-reveal">
              Bạn lựa chọn khách sạn nào?
            </h1>
            <p className="text-muted-foreground mb-8 text-sm md:text-base hero-reveal hero-reveal-delay-1">
              Hơn 500 khách sạn hạng sang trên toàn quốc giá tốt đang chờ bạn
            </p>

            <div className="flex flex-col md:flex-row items-center gap-3 max-w-3xl mx-auto hero-reveal hero-reveal-delay-2">
              <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-3 flex-1 w-full bg-white hover:border-teal-300 transition-colors">
                <Search size={18} className="text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  placeholder="Nhập tên khách sạn"
                  className="w-full text-sm outline-none text-gray-700 placeholder:text-gray-400 bg-transparent"
                />
              </div>

              <div className="relative w-full md:w-auto">
                <select
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); setCurrentPage(1); }}
                  className="appearance-none flex items-center gap-2 border border-gray-200 rounded-full pl-9 py-3 pr-9 text-sm text-gray-600 hover:border-teal-300 transition-colors w-full md:w-auto whitespace-nowrap bg-white cursor-pointer"
                >
                  {locationOptions.map((l) => (<option key={l}>{l}</option>))}
                </select>
                <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-600 pointer-events-none" />
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <div className="relative w-full md:w-auto">
                <select
                  value={priceRange}
                  onChange={(e) => { setPriceRange(e.target.value); setCurrentPage(1); }}
                  className="appearance-none flex items-center gap-2 border border-gray-200 rounded-full pl-9 py-3 pr-9 text-sm text-gray-600 hover:border-teal-300 transition-colors w-full md:w-auto whitespace-nowrap bg-white cursor-pointer"
                >
                  {priceOptions.map((p) => (<option key={p}>{p}</option>))}
                </select>
                <CircleDollarSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-600 pointer-events-none" />
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <Button onClick={() => setCurrentPage(1)} className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 w-full md:w-auto btn-ripple animate-pulse-glow" size="lg">
                Tìm kiếm
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Results with Sidebar ── */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-foreground">
              Tìm thấy {filtered.length} khách sạn
            </h2>
            <div className="w-20 h-1 mt-2 bg-teal-400 rounded" />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-border rounded-lg px-3 py-2 text-sm text-muted-foreground bg-white cursor-pointer"
          >
            <option value="none">Không sắp xếp</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
            <option value="rating">Đánh giá cao nhất</option>
          </select>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filter */}
          <aside className="w-full lg:w-64 shrink-0">
            <div className="bg-white rounded-xl ring-1 ring-border p-5 sticky top-20">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-foreground">
                  Lọc kết quả
                  {activeFilterCount > 0 && (
                    <span className="ml-2 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </h3>
                <button onClick={resetFilters} className="text-xs text-muted-foreground hover:text-teal-600 underline">
                  Đặt lại
                </button>
              </div>

              {/* Star rating */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-foreground mb-3">Xếp hạng sao</h4>
                <div className="space-y-2">
                  {starOptions.map((s) => (
                    <label key={s} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedStars.includes(s)}
                        onChange={() => toggleStar(s)}
                        className="w-4 h-4 rounded border-gray-300 accent-teal-600"
                      />
                      <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-1">
                        {s} sao
                        <span className="flex">
                          {Array.from({ length: s }).map((_, i) => (
                            <Star key={i} size={10} className="fill-yellow-400 text-yellow-400" />
                          ))}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Tiện ích</h4>
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {amenityOptions.map((a) => (
                    <label key={a} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(a)}
                        onChange={() => toggleAmenity(a)}
                        className="w-4 h-4 rounded border-gray-300 accent-teal-600 shrink-0"
                      />
                      <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                        {a}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Hotel list */}
          <div className="flex-1">
            {loading ? (
              <div className="text-center py-16">
                <p className="text-sm text-muted-foreground">Đang tải...</p>
              </div>
            ) : paginated.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg font-semibold text-gray-400 mb-2">Không tìm thấy khách sạn</p>
                <p className="text-sm text-muted-foreground mb-4">Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                <Button variant="outline" onClick={resetFilters} className="rounded-full">Đặt lại bộ lọc</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {paginated.map((hotel, i) => (
                  <ScrollReveal key={hotel.id} delay={i * 80}>
                    <Link href={`/khach-san/${hotel.slug}`} className="bg-white rounded-xl ring-1 ring-border overflow-hidden flex flex-col md:flex-row card-hover group block">
                      <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0 overflow-hidden">
                        <Image src={hotel.image} alt={hotel.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 288px" />
                        <Badge className="absolute top-3 left-3 bg-teal-600/90 text-white text-[10px] hover:bg-teal-600">
                          <Star size={10} className="fill-white" /> {hotel.rating} ({hotel.reviews?.length || 0}) đánh giá
                        </Badge>
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <MapPin size={12} /> {hotel.location}
                        </div>
                        <h3 className="font-bold text-foreground text-lg mb-2 group-hover:text-teal-600 transition-colors">{hotel.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1"><Building2 size={12} /> {hotel.stars} sao</span>
                          <span className="ml-1 flex items-center gap-0.5">
                            {Array.from({ length: hotel.stars }).map((_, i) => (
                              <Star key={i} size={10} className="fill-yellow-400 text-yellow-400" />
                            ))}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {hotel.amenities.slice(0, 5).map((amenity) => (
                            <Badge key={amenity} variant="secondary" className="text-[11px] font-normal">{amenity}</Badge>
                          ))}
                          {hotel.amenities.length > 5 && (
                            <Badge variant="secondary" className="text-[11px] font-normal">+{hotel.amenities.length - 5}</Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <div>
                            <span className="text-teal-700 font-bold text-lg">{hotel.priceDisplay}đ</span>
                            <span className="text-sm text-muted-foreground"> / phòng</span>
                          </div>
                          <span className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-6 py-2 text-sm font-medium btn-ripple transition-colors">Xem chi tiết</span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                ))}
              </div>
            )}

            {/* Pagination */}
            {filtered.length > 0 && !loading && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4">
                <p className="text-sm text-muted-foreground">
                  Đang xem: <strong>{paginated.length}</strong> của <strong>{filtered.length}</strong>
                </p>
                <div className="flex items-center gap-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        page === currentPage
                          ? "bg-teal-600 text-white"
                          : "border border-border text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  {totalPages > 5 && (
                    <>
                      <span className="px-1 text-muted-foreground">...</span>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                          currentPage === totalPages
                            ? "bg-teal-600 text-white"
                            : "border border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <ScrollReveal direction="left">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">Đánh giá từ những người đã trải nghiệm</h2>
              <div className="bg-white rounded-2xl p-6 shadow-sm relative">
                <Quote size={32} className="text-teal-200 mb-3" />
                <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">
                  &quot;Chúng tôi đã có một kỳ nghỉ tuyệt vời tại Hội An nhờ dịch vụ đặt phòng của Mixivivu. Khách sạn Golden Holiday thực sự vượt quá sự kỳ vọng của chúng tôi.&quot;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm shrink-0">NH</div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">Nguyễn Thị Hương</p>
                    <p className="text-xs text-muted-foreground">Du khách từ Hà Nội</p>
                  </div>
                  <div className="ml-auto flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} className="fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" className="mt-0 lg:mt-14 space-y-4">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">TM</div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">Trần Văn Minh</p>
                    <p className="text-xs text-muted-foreground">Pullman Đà Nẵng Beach Resort</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed italic">
                  &quot;Tìm kiếm và đặt phòng trên Mixivivu rất dễ dàng, giá cả hợp lý.&quot;
                </p>
                <div className="flex gap-0.5 mt-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} className="fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <p className="text-xl font-bold text-teal-600"><AnimatedCounter end={500} suffix="+" /></p>
                  <p className="text-xs text-muted-foreground mt-1">Khách sạn</p>
                </div>
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <p className="text-xl font-bold text-teal-600"><AnimatedCounter end={10} suffix="k+" /></p>
                  <p className="text-xs text-muted-foreground mt-1">Lượt đặt phòng</p>
                </div>
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <p className="text-xl font-bold text-teal-600">4.8/5</p>
                  <p className="text-xs text-muted-foreground mt-1">Đánh giá TB</p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ── Destinations ── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <ScrollReveal>
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Các điểm đến của Mixivivu</h2>
            <p className="text-muted-foreground text-sm">Tìm và so sánh những khách sạn tốt nhất tại những điểm đến hàng đầu</p>
          </div>
        </ScrollReveal>
        <ScrollReveal stagger className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {destinations.slice(0, 3).map((dest) => (
            <Link key={dest.name} href={`/khach-san?location=${encodeURIComponent(dest.name)}`} className="relative rounded-2xl overflow-hidden h-48 group block">
              <Image src={dest.image} alt={dest.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4 text-white">
                <p className="font-bold text-lg">{dest.name}</p>
                <p className="text-xs text-white/80">{dest.count} khách sạn</p>
              </div>
            </Link>
          ))}
        </ScrollReveal>
        <ScrollReveal stagger className="grid grid-cols-2 gap-4 mt-4">
          {destinations.slice(3).map((dest) => (
            <Link key={dest.name} href={`/khach-san?location=${encodeURIComponent(dest.name)}`} className="relative rounded-2xl overflow-hidden h-48 group block">
              <Image src={dest.image} alt={dest.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4 text-white">
                <p className="font-bold text-lg">{dest.name}</p>
                <p className="text-xs text-white/80">{dest.count} khách sạn</p>
              </div>
            </Link>
          ))}
        </ScrollReveal>
      </section>

      {/* ── Partners ── */}
      <section className="bg-gray-50 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Đối tác Cùng các Khách Sạn Lớn</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Mixivivu hợp tác với hàng trăm chuỗi khách sạn quốc tế và trong nước uy tín.
                </p>
              </div>
              <div className="grid grid-cols-5 gap-4">
                {hotelPartners.map((brand) => (
                  <div key={brand} className="h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 px-2 card-hover">
                    <span className="text-xs font-bold text-gray-500 text-center leading-tight">{brand}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── Blog ── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <ScrollReveal>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">Khám phá Sự đặc sắc và</h2>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Cập nhật tin tức mới nhất</h2>
            </div>
            <Link href="/blog" className="hidden md:flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors shrink-0">
              Xem tất cả <ChevronRight size={15} />
            </Link>
          </div>
        </ScrollReveal>
        <ScrollReveal stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <Link key={post.title} href="/blog" className="group block">
              <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-100 bg-white card-hover">
                <div className="relative h-48">
                  <Image src={post.image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  <span className="absolute top-3 left-3 bg-teal-600 text-white text-xs px-2 py-1 rounded-full">{post.category}</span>
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted-foreground mb-2">{post.date}</p>
                  <h3 className="font-semibold text-sm text-gray-900 leading-snug group-hover:text-teal-600 transition-colors line-clamp-2">{post.title}</h3>
                </div>
              </div>
            </Link>
          ))}
        </ScrollReveal>
      </section>
    </>
  );
}
