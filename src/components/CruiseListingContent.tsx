"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, MapPin, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, Star, Anchor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import { Cruise } from "@/types";

/* ─── Data ─── */
interface CruiseListing {
  id: number;
  slug: string;
  name: string;
  image: string;
  rating: number;
  reviews: number;
  location: string;
  launchYear: number;
  hullType: string;
  cabins: number;
  stars: number;
  amenities: string[];
  price: number;
  priceDisplay: string;
}

const starOptions = [3, 4, 5];
const amenityOptions = [
  "Phòng gia đình", "Có bể sục", "Bao gồm tất cả các bữa ăn", "Giáp biển",
  "Quầy bar", "Lễ tân 24 giờ", "Khu vực bãi tắm riêng", "Nhà hàng",
  "Trung tâm thể dục", "Phòng có bồn tắm", "Wi-Fi miễn phí",
  "Miễn phí kayaking", "Trung tâm Spa & chăm sóc sức khỏe",
  "Chỗ đỗ xe miễn phí", "Miễn phí xe đưa đón", "Có bể bơi ngoài trời",
  "Đi tuyến Lan Hạ", "Phòng không hút thuốc",
];

const locationOptions = ["Tất cả địa điểm", "Vịnh Hạ Long", "Vịnh Lan Hạ", "Đảo Cát Bà"];
const priceOptions = ["Tất cả mức giá", "Dưới 3 triệu", "3 - 5 triệu", "Trên 5 triệu"];

/* ─── Component ─── */
export default function CruiseListingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [allCruises, setAllCruises] = useState<CruiseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [selectedStars, setSelectedStars] = useState<number[]>(() => {
    const s = searchParams.get("stars");
    return s ? s.split(",").map(Number).filter(Boolean) : [];
  });
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(() => {
    const a = searchParams.get("amenities");
    return a ? a.split(",").filter(Boolean) : [];
  });
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "none");
  const [location, setLocation] = useState(searchParams.get("location") || "Tất cả địa điểm");
  const [priceRange, setPriceRange] = useState(searchParams.get("price") || "Tất cả mức giá");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 5;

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
    router.replace(qs ? `?${qs}` : "/du-thuyen", { scroll: false });
  }, [search, location, priceRange, selectedStars, selectedAmenities, sortBy, router]);

  useEffect(() => {
    fetch("/api/cruises")
      .then((res) => res.json())
      .then((data: Cruise[] | { error: string }) => {
        // Guard against the API returning `{ error: ... }` on failure.
        if (!Array.isArray(data)) { setAllCruises([]); setLoading(false); return; }
        const mapped: CruiseListing[] = data.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          image: c.image,
          rating: c.rating,
          reviews: Array.isArray(c.reviews) ? c.reviews.length : 0,
          location: c.location,
          launchYear: c.launchYear,
          hullType: c.hullType,
          cabins: c.cabins,
          stars: c.stars,
          amenities: c.amenities,
          price: c.price,
          priceDisplay: c.priceDisplay,
        }));
        setAllCruises(mapped);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const toggleStar = (s: number) =>
    setSelectedStars((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const reset = () => {
    setSearch("");
    setSelectedStars([]);
    setSelectedAmenities([]);
    setSortBy("none");
    setLocation("Tất cả địa điểm");
    setPriceRange("Tất cả mức giá");
    setCurrentPage(1);
  };

  const filtered = useMemo(() => {
    let list = [...allCruises];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }

    // Location
    if (location !== "Tất cả địa điểm") {
      list = list.filter((c) => c.location === location);
    }

    // Price range
    if (priceRange === "Dưới 3 triệu") list = list.filter((c) => c.price < 3000000);
    else if (priceRange === "3 - 5 triệu") list = list.filter((c) => c.price >= 3000000 && c.price <= 5000000);
    else if (priceRange === "Trên 5 triệu") list = list.filter((c) => c.price > 5000000);

    // Stars
    if (selectedStars.length > 0) {
      list = list.filter((c) => selectedStars.includes(c.stars));
    }

    // Amenities
    if (selectedAmenities.length > 0) {
      list = list.filter((c) => selectedAmenities.every((a) => c.amenities.includes(a)));
    }

    // Sort
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [allCruises, search, selectedStars, selectedAmenities, sortBy, location, priceRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  const activeFilterCount = selectedStars.length + selectedAmenities.length;

  return (
    <>
      {/* Search Hero */}
      <section className="relative bg-gradient-to-b from-sky-50 to-white overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto px-4 pt-10 pb-12">
          <div className="bg-white rounded-2xl shadow-md px-6 py-8 md:px-10 md:py-8 text-center">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 hero-reveal">
              Bạn lựa chọn du thuyền Hạ Long nào?
            </h1>
            <p className="text-muted-foreground mb-6 text-sm hero-reveal hero-reveal-delay-1">
              Hơn 100 tour du thuyền hạng sang giá tốt đang chờ bạn
            </p>

            <div className="flex flex-col md:flex-row items-center gap-3 max-w-3xl mx-auto hero-reveal hero-reveal-delay-2">
              <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-3 flex-1 w-full bg-white hover:border-teal-300 transition-colors">
                <Search size={18} className="text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                  placeholder="Nhập tên du thuyền"
                  className="w-full text-sm outline-none text-gray-700 placeholder:text-gray-400 bg-transparent"
                />
              </div>

              {/* Location dropdown */}
              <div className="relative w-full md:w-auto">
                <select
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); setCurrentPage(1); }}
                  className="appearance-none flex items-center gap-2 border border-gray-200 rounded-full px-4 py-3 pr-8 text-sm text-gray-600 hover:border-teal-300 transition-colors w-full md:w-auto whitespace-nowrap bg-white cursor-pointer"
                >
                  {locationOptions.map((l) => (<option key={l}>{l}</option>))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              {/* Price dropdown */}
              <div className="relative w-full md:w-auto">
                <select
                  value={priceRange}
                  onChange={(e) => { setPriceRange(e.target.value); setCurrentPage(1); }}
                  className="appearance-none flex items-center gap-2 border border-gray-200 rounded-full px-4 py-3 pr-8 text-sm text-gray-600 hover:border-teal-300 transition-colors w-full md:w-auto whitespace-nowrap bg-white cursor-pointer"
                >
                  {priceOptions.map((p) => (<option key={p}>{p}</option>))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <Button
                onClick={() => setCurrentPage(1)}
                className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 w-full md:w-auto btn-ripple animate-pulse-glow"
                size="lg"
              >
                Tìm kiếm
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-foreground">
              Tìm thấy {filtered.length} kết quả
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
                <button onClick={reset} className="text-xs text-muted-foreground hover:text-teal-600 underline">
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
                        onChange={() => { toggleStar(s); setCurrentPage(1); }}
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
                        onChange={() => { toggleAmenity(a); setCurrentPage(1); }}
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

          {/* Cruise list */}
          <div className="flex-1">
            {paginated.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg font-semibold text-gray-400 mb-2">Không tìm thấy kết quả</p>
                <p className="text-sm text-muted-foreground mb-4">Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
                <Button variant="outline" onClick={reset} className="rounded-full">Đặt lại bộ lọc</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {paginated.map((cruise, i) => (
                  <ScrollReveal key={cruise.id} delay={i * 80}>
                    <Link href={`/du-thuyen/${cruise.slug}`} className="bg-white rounded-xl ring-1 ring-border overflow-hidden flex flex-col md:flex-row card-hover group block">
                      <div className="relative w-full md:w-72 h-52 md:h-auto shrink-0 overflow-hidden">
                        <Image src={cruise.image} alt={cruise.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 288px" />
                        <Badge className="absolute top-3 left-3 bg-teal-600/90 text-white text-[10px] hover:bg-teal-600">
                          <Star size={10} className="fill-white" /> {cruise.rating} ({cruise.reviews}) đánh giá
                        </Badge>
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <MapPin size={12} /> {cruise.location}
                        </div>
                        <h3 className="font-bold text-foreground text-lg mb-2 group-hover:text-teal-600 transition-colors">{cruise.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1"><Anchor size={12} /> Hạ thủy {cruise.launchYear}</span>
                          <span>-</span>
                          <span>{cruise.hullType} - {cruise.cabins} phòng</span>
                          <span className="ml-2 flex items-center gap-0.5">
                            {Array.from({ length: cruise.stars }).map((_, i) => (
                              <Star key={i} size={10} className="fill-yellow-400 text-yellow-400" />
                            ))}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {cruise.amenities.slice(0, 5).map((amenity) => (
                            <Badge key={amenity} variant="secondary" className="text-[11px] font-normal">{amenity}</Badge>
                          ))}
                          {cruise.amenities.length > 5 && (
                            <Badge variant="secondary" className="text-[11px] font-normal">+{cruise.amenities.length - 5}</Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <div>
                            <span className="text-teal-700 font-bold text-lg">{cruise.priceDisplay}đ</span>
                            <span className="text-sm text-muted-foreground"> / khách</span>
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
            {filtered.length > 0 && (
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
      </div>
    </>
  );
}
