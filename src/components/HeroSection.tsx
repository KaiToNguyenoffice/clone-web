"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, ChevronDown, CircleDollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

const locationOptions = ["Tất cả địa điểm", "Vịnh Hạ Long", "Vịnh Lan Hạ", "Đảo Cát Bà"];
const priceOptions = ["Tất cả mức giá", "Dưới 3 triệu", "3 - 5 triệu", "Trên 5 triệu"];

export default function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("Tất cả địa điểm");
  const [priceRange, setPriceRange] = useState("Tất cả mức giá");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (location !== "Tất cả địa điểm") params.set("location", location);
    if (priceRange !== "Tất cả mức giá") params.set("price", priceRange);
    const qs = params.toString();
    router.push(`/du-thuyen${qs ? `?${qs}` : ""}`);
  };

  return (
    <section className="relative">
      {/* Video Banner */}
      <div className="relative z-0 w-full max-w-5xl mx-auto overflow-hidden rounded-b-3xl">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/hero-video-poster.webp"
          className="w-full h-auto object-cover"
        >
          <source src="/images/hero-video.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Text + Search - overlapping video */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 -mt-14 md:-mt-20">
        <div className="bg-white rounded-2xl shadow-lg px-6 py-8 md:px-10 md:py-10 text-center">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3 hero-reveal">
            Bạn lựa chọn du thuyền Hạ Long nào?
          </h1>
          <p className="text-muted-foreground mb-8 text-sm md:text-base hero-reveal hero-reveal-delay-1">
            Hơn 100 tour du thuyền sang trọng, đẳng cấp 5 sao thăm vịnh Hạ Long và vịnh Lan Hạ đang chờ đón bạn.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
            className="flex flex-col md:flex-row items-center gap-3 max-w-3xl mx-auto hero-reveal hero-reveal-delay-2"
          >
            <div className="flex items-center gap-2 border border-gray-200 rounded-full px-4 py-3 flex-1 w-full bg-white hover:border-teal-300 transition-colors">
              <Search size={18} className="text-muted-foreground shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nhập tên du thuyền"
                className="w-full text-sm outline-none text-gray-700 placeholder:text-gray-400 bg-transparent"
              />
            </div>

            <div className="relative w-full md:w-auto">
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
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
                onChange={(e) => setPriceRange(e.target.value)}
                className="appearance-none flex items-center gap-2 border border-gray-200 rounded-full pl-9 py-3 pr-9 text-sm text-gray-600 hover:border-teal-300 transition-colors w-full md:w-auto whitespace-nowrap bg-white cursor-pointer"
              >
                {priceOptions.map((p) => (<option key={p}>{p}</option>))}
              </select>
              <CircleDollarSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-600 pointer-events-none" />
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 w-full md:w-auto btn-ripple animate-pulse-glow" size="lg">
              Tìm kiếm
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
