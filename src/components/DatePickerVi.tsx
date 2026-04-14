"use client";

import { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { vi } from "react-day-picker/locale";

interface DatePickerViProps {
  label: string;
  defaultDate?: Date;
}

export default function DatePickerVi({ label, defaultDate }: DatePickerViProps) {
  const [date, setDate] = useState<Date | undefined>(defaultDate || new Date());
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (d: Date | undefined) => {
    if (!d) return "";
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div ref={ref} className="relative">
      <fieldset
        onClick={() => setOpen(!open)}
        className="border border-border rounded-full px-4 py-2.5 hover:border-teal-300 transition-colors cursor-pointer relative"
      >
        <legend className="text-xs text-muted-foreground px-1 ml-1">
          {label}
        </legend>
        <div className="flex items-center gap-2 -mt-1">
          <CalendarIcon size={16} className="text-muted-foreground shrink-0" />
          <span className="text-sm">{formatDate(date)}</span>
        </div>
      </fieldset>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white rounded-xl shadow-lg ring-1 ring-border">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              setDate(d);
              setOpen(false);
            }}
            locale={vi}
          />
        </div>
      )}
    </div>
  );
}
