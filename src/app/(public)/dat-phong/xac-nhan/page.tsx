"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  CalendarDays,
  Users,
  MapPin,
  Phone,
  Mail,
  Ship,
  Hotel,
  FileText,
  ArrowLeft,
  Loader2,
  CreditCard,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "@/types";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { label: "Đã xác nhận", color: "bg-teal-100 text-teal-700" },
  cancelled: { label: "Đã hủy", color: "bg-red-100 text-red-700" },
  completed: { label: "Hoàn thành", color: "bg-blue-100 text-blue-700" },
};

export default function BookingConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 size={32} className="animate-spin text-teal-600" />
        </div>
      }
    >
      <BookingConfirmationContent />
    </Suspense>
  );
}

function BookingConfirmationContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("id");
  const accessToken = searchParams.get("token");
  const tokenQuery = accessToken ? `&token=${encodeURIComponent(accessToken)}` : "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bookingId) {
      setError("Không tìm thấy mã đặt phòng");
      setLoading(false);
      return;
    }

    fetch(`/api/user/bookings?id=${bookingId}${tokenQuery}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Booking) => {
        setBooking(data);
      })
      .catch(() => setError("Lỗi khi tải thông tin đặt phòng"))
      .finally(() => setLoading(false));
  }, [bookingId, tokenQuery]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-teal-600" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-lg text-gray-600">{error}</p>
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft size={16} className="mr-2" />
            Về trang chủ
          </Button>
        </Link>
      </div>
    );
  }

  const status = STATUS_MAP[booking.status] ?? STATUS_MAP.pending;
  const ServiceIcon = booking.type === "cruise" ? Ship : Hotel;
  const serviceHref =
    booking.type === "cruise"
      ? `/du-thuyen/${booking.serviceSlug}`
      : `/khach-san/${booking.serviceSlug}`;

  return (
    <div className="min-h-screen bg-gray-50/50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-teal-100 mb-4">
            <CheckCircle2 size={40} className="text-teal-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Đặt phòng thành công!
          </h1>
          <p className="text-muted-foreground">
            Cảm ơn bạn đã đặt phòng. Chúng tôi sẽ liên hệ sớm nhất.
          </p>
        </div>

        {/* Booking card */}
        <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-teal-600 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText size={20} />
              <div>
                <p className="text-xs text-teal-200">Mã đặt phòng</p>
                <p className="font-bold text-lg">#{booking.id}</p>
              </div>
            </div>
            <Badge className={`${status.color} text-xs font-medium`}>
              {status.label}
            </Badge>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Service info */}
            <div className="flex items-start gap-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
                <ServiceIcon size={20} className="text-teal-600" />
              </div>
              <div>
                <Link
                  href={serviceHref}
                  className="font-semibold text-gray-900 hover:text-teal-600 transition-colors"
                >
                  {booking.serviceName}
                </Link>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {booking.roomName}
                </p>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoRow
                icon={<CalendarDays size={16} className="text-teal-600" />}
                label="Ngày nhận phòng"
                value={formatDate(booking.checkIn)}
              />
              <InfoRow
                icon={<CalendarDays size={16} className="text-teal-600" />}
                label="Ngày trả phòng"
                value={formatDate(booking.checkOut)}
              />
              <InfoRow
                icon={<Users size={16} className="text-teal-600" />}
                label="Số khách"
                value={`${booking.guests} người`}
              />
              <InfoRow
                icon={<MapPin size={16} className="text-teal-600" />}
                label="Tổng tiền"
                value={`${booking.totalPriceDisplay}đ`}
                highlight
              />
            </div>

            {/* Customer info */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-semibold text-gray-900">
                Thông tin khách hàng
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow
                  icon={<Users size={16} className="text-gray-400" />}
                  label="Họ tên"
                  value={booking.customerName}
                />
                <InfoRow
                  icon={<Phone size={16} className="text-gray-400" />}
                  label="Điện thoại"
                  value={booking.customerPhone}
                />
                {booking.customerEmail && (
                  <InfoRow
                    icon={<Mail size={16} className="text-gray-400" />}
                    label="Email"
                    value={booking.customerEmail}
                  />
                )}
              </div>
              {booking.notes && (
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-xs text-muted-foreground">Ghi chú</p>
                  <p className="text-sm text-gray-700 mt-0.5">{booking.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Payment status */}
          {booking.paymentStatus === "paid" ? (
            <div className="mx-6 mb-4 flex items-center gap-2 bg-green-50 text-green-700 rounded-lg p-3 text-sm">
              <CheckCircle2 size={16} />
              <span>Đã thanh toán {booking.paymentMethod === "bank_transfer" ? "qua chuyển khoản" : booking.paymentMethod === "momo" ? "qua MoMo" : booking.paymentMethod === "vnpay" ? "qua VNPay" : ""}</span>
              {booking.paymentRef && <span className="ml-auto font-mono text-xs">{booking.paymentRef}</span>}
            </div>
          ) : booking.paymentStatus === "pending" ? (
            <div className="mx-6 mb-4">
              <Link href={`/thanh-toan?bookingId=${booking.id}${tokenQuery}`}>
                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                  <Clock size={16} className="mr-2" />
                  Tiếp tục thanh toán
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mx-6 mb-4">
              <Link href={`/thanh-toan?bookingId=${booking.id}${tokenQuery}`}>
                <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                  <CreditCard size={16} className="mr-2" />
                  Thanh toán ngay
                </Button>
              </Link>
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
            <Link href={serviceHref} className="flex-1">
              <Button variant="outline" className="w-full">
                <ArrowLeft size={16} className="mr-2" />
                Quay lại
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                Về trang chủ
              </Button>
            </Link>
          </div>
        </div>

        {/* Note */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Nhân viên sẽ liên hệ qua số điện thoại hoặc email để xác nhận đơn đặt
          phòng của bạn trong vòng 24h.
        </p>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p
          className={`text-sm ${
            highlight ? "font-bold text-teal-700" : "font-medium text-gray-900"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
