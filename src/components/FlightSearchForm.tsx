"use client";

import { useState } from "react";
import { Plane, MapPin, Users, Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import DatePickerVi from "@/components/DatePickerVi";

function FloatingInput({
  label,
  icon: Icon,
  placeholder,
  type = "text",
  defaultValue,
  min,
}: {
  label: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
  placeholder?: string;
  type?: string;
  defaultValue?: string | number;
  min?: number;
}) {
  return (
    <fieldset className="border border-border rounded-full px-4 py-2.5 hover:border-teal-300 focus-within:border-teal-400 transition-colors relative">
      <legend className="text-xs text-muted-foreground px-1 ml-1">
        {label}
      </legend>
      <div className="flex items-center gap-2 -mt-1">
        <Icon size={16} className="text-muted-foreground shrink-0" />
        <input
          type={type}
          placeholder={placeholder}
          defaultValue={defaultValue}
          min={min}
          className="w-full text-sm outline-none bg-transparent placeholder:text-muted-foreground/60"
        />
      </div>
    </fieldset>
  );
}

export default function FlightSearchForm() {
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("one-way");

  return (
    <section className="relative">
      {/* Video Banner */}
      <div className="relative z-0 max-w-5xl mx-auto rounded-b-3xl overflow-hidden">
        <video autoPlay loop muted playsInline preload="metadata" poster="/images/flight-video-poster.webp" className="w-full h-auto object-cover">
          <source src="/images/flight-video.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Search form card */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 -mt-6 md:-mt-10">
        <div className="bg-white rounded-2xl shadow-xl overflow-visible p-6 md:p-8">
          <h1 className="text-xl md:text-2xl font-bold text-foreground text-center mb-2 hero-reveal">
            Mở cánh cửa khám phá cùng Mixivivu
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-6 hero-reveal hero-reveal-delay-1">
            Mixivivu - Đặt chân lên đỉnh mây với một bước nhảy
          </p>

          {/* Trip type */}
          <div className="flex items-center gap-6 mb-5 hero-reveal hero-reveal-delay-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                checked={tripType === "one-way"}
                onChange={() => setTripType("one-way")}
                className="w-4 h-4 accent-teal-600"
              />
              <span className="text-sm">Một chiều</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="tripType"
                checked={tripType === "round-trip"}
                onChange={() => setTripType("round-trip")}
                className="w-4 h-4 accent-teal-600"
              />
              <span className="text-sm">Khứ hồi</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer ml-auto">
              <input type="checkbox" className="w-4 h-4 accent-teal-600" />
              <span className="text-sm text-muted-foreground">Vé rẻ nhất tháng</span>
            </label>
          </div>

          {/* From / To */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <FloatingInput label="Điểm đi" icon={Plane} placeholder="Vui lòng nhập điểm đi" />
            <FloatingInput label="Điểm đến" icon={MapPin} placeholder="Vui lòng nhập điểm đến" />
          </div>

          {/* Date(s) + Passengers + Search — single row on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* Dates — z-20 so calendar overlays fields below */}
            <div className={`relative z-20 ${tripType === "round-trip" ? "md:col-span-4 grid grid-cols-2 gap-4" : "md:col-span-2"}`}>
              <DatePickerVi label="Ngày đi" defaultDate={new Date(2026, 3, 3)} />
              {tripType === "round-trip" && (
                <DatePickerVi label="Ngày về" defaultDate={new Date(2026, 3, 10)} />
              )}
            </div>

            {/* Passengers */}
            <div className={`grid grid-cols-3 gap-4 ${tripType === "round-trip" ? "md:col-span-5" : "md:col-span-7"}`}>
              <FloatingInput label="Người lớn" icon={Users} type="number" defaultValue={1} min={1} />
              <FloatingInput label="Trẻ em" icon={Users} type="number" defaultValue={0} min={0} />
              <FloatingInput label="Em bé" icon={Baby} type="number" defaultValue={0} min={0} />
            </div>

            {/* Search button */}
            <div className="md:col-span-3">
              <Button className="bg-teal-500 hover:bg-teal-600 text-white rounded-full h-12 text-base w-full shadow-lg shadow-teal-200 btn-ripple animate-pulse-glow">
                Tìm chuyến bay
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
