"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  Users,
  MapPin,
  Ship,
  Hotel,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import type { BookingType, Room } from "@/types";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: BookingType;
  serviceId: number;
  serviceName: string;
  serviceSlug: string;
  serviceLocation: string;
  room: Room;
}

export default function BookingModal({
  open,
  onOpenChange,
  type,
  serviceId,
  serviceName,
  serviceSlug,
  serviceLocation,
  room,
}: BookingModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const resetForm = () => {
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setCheckIn("");
    setCheckOut("");
    setGuests(1);
    setNotes("");
    setSuccess(false);
  };

  const handleClose = (val: boolean) => {
    if (!val) resetForm();
    onOpenChange(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          serviceId,
          serviceName,
          serviceSlug,
          roomName: room.name,
          customerName,
          customerEmail,
          customerPhone,
          checkIn,
          checkOut,
          guests,
          totalPrice: room.price,
          totalPriceDisplay: room.priceDisplay,
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Đặt phòng thất bại");
      }

      const booking = await res.json();
      if (typeof booking.accessToken !== "string") {
        throw new Error("Booking access token missing");
      }
      setSuccess(true);

      setTimeout(() => {
        handleClose(false);
        router.push(
          `/dat-phong/xac-nhan?id=${booking.id}&token=${encodeURIComponent(booking.accessToken)}`
        );
      }, 1500);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Đặt phòng thất bại");
    } finally {
      setLoading(false);
    }
  };

  const ServiceIcon = type === "cruise" ? Ship : Hotel;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        {success ? (
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <CheckCircle2 size={56} className="text-teal-600" />
            <h3 className="text-xl font-bold text-gray-900">
              Đặt phòng thành công!
            </h3>
            <p className="text-sm text-muted-foreground text-center">
              Đang chuyển đến trang xác nhận...
            </p>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg">Đặt phòng</DialogTitle>
              <DialogDescription>
                Điền thông tin để hoàn tất đặt phòng
              </DialogDescription>
            </DialogHeader>

            {/* Service & Room info */}
            <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-3 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                <ServiceIcon size={16} className="text-teal-600" />
                {serviceName}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin size={12} />
                {serviceLocation}
              </div>
              <div className="flex items-center justify-between">
                <Badge
                  variant="secondary"
                  className="text-xs bg-teal-100 text-teal-700"
                >
                  {room.name}
                </Badge>
                <span className="text-sm font-bold text-teal-700">
                  {room.priceDisplay}đ
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Customer info */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs font-medium">
                    Họ tên <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">
                      Số điện thoại <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0912 345 678"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Email</Label>
                    <Input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="email@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Dates & guests */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <CalendarDays size={12} />
                      Ngày nhận phòng <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={today}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <CalendarDays size={12} />
                      Ngày trả phòng <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || today}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-medium flex items-center gap-1">
                    <Users size={12} />
                    Số khách (tối đa {room.maxGuests})
                  </Label>
                  <Input
                    type="number"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    min={1}
                    max={room.maxGuests}
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label className="text-xs font-medium">Ghi chú</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Yêu cầu đặc biệt, thời gian đến..."
                  rows={2}
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-full"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin mr-2" />
                    Đang xử lý...
                  </>
                ) : (
                  "Xác nhận đặt phòng"
                )}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
