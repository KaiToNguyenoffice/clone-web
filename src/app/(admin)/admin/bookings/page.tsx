"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { Ship, Hotel, Trash2, CheckCircle, XCircle, Clock, CreditCard, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Booking, BookingStatus } from "@/types";

const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; color: string; icon: typeof Clock }
> = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  confirmed: { label: "Đã xác nhận", color: "bg-teal-100 text-teal-700", icon: CheckCircle },
  cancelled: { label: "Đã hủy", color: "bg-red-100 text-red-700", icon: XCircle },
  completed: { label: "Hoàn thành", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/bookings");
      if (!res.ok) throw new Error();
      const data: Booking[] = await res.json();
      setBookings(data.sort((a, b) => b.id - a.id));
    } catch {
      toast.error("Không thể tải danh sách đặt phòng");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateStatus = async (id: number, status: BookingStatus) => {
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success("Cập nhật trạng thái thành công");
      fetchBookings();
    } catch {
      toast.error("Không thể cập nhật trạng thái");
    }
  };

  const deleteBooking = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa đơn đặt phòng này?")) return;
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Xóa đơn đặt phòng thành công");
      fetchBookings();
    } catch {
      toast.error("Không thể xóa đơn đặt phòng");
    }
  };

  const filtered =
    filterStatus === "all"
      ? bookings
      : bookings.filter((b) => b.status === filterStatus);

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý đặt phòng</h1>
        <p className="mt-1 text-sm text-gray-500">
          {bookings.length} đơn đặt phòng
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Tổng đơn" value={stats.total} color="bg-gray-100 text-gray-700" />
        <StatCard label="Chờ xác nhận" value={stats.pending} color="bg-yellow-100 text-yellow-700" />
        <StatCard label="Đã xác nhận" value={stats.confirmed} color="bg-teal-100 text-teal-700" />
        <StatCard label="Hoàn thành" value={stats.completed} color="bg-blue-100 text-blue-700" />
      </div>

      {/* Filter */}
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-gray-600">Lọc:</span>
        <Select value={filterStatus} onValueChange={(val) => { if (val) setFilterStatus(val); }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="pending">Chờ xác nhận</SelectItem>
            <SelectItem value="confirmed">Đã xác nhận</SelectItem>
            <SelectItem value="completed">Hoàn thành</SelectItem>
            <SelectItem value="cancelled">Đã hủy</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bookings list */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">
          Đang tải...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Chưa có đơn đặt phòng nào
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const statusCfg = STATUS_CONFIG[booking.status];
            const TypeIcon = booking.type === "cruise" ? Ship : Hotel;

            return (
              <div
                key={booking.id}
                className="bg-white rounded-xl ring-1 ring-gray-200 p-5 shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  {/* Left info */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-900">
                        #{booking.id}
                      </span>
                      <Badge className={`${statusCfg.color} text-xs`}>
                        {statusCfg.label}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="text-xs gap-1"
                      >
                        <TypeIcon size={12} />
                        {booking.type === "cruise"
                          ? "Du thuyền"
                          : "Khách sạn"}
                      </Badge>
                    </div>

                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        {booking.serviceName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.roomName}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Khách:</span>{" "}
                        <span className="font-medium">{booking.customerName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">SĐT:</span>{" "}
                        <span className="font-medium">{booking.customerPhone}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Nhận:</span>{" "}
                        <span className="font-medium">{booking.checkIn}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Trả:</span>{" "}
                        <span className="font-medium">{booking.checkOut}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <span>
                        <span className="text-muted-foreground">Số khách:</span>{" "}
                        <span className="font-medium">{booking.guests}</span>
                      </span>
                      <span>
                        <span className="text-muted-foreground">Tổng:</span>{" "}
                        <span className="font-bold text-teal-700">
                          {booking.totalPriceDisplay}đ
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(booking.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>

                    {/* Payment status */}
                    <div className="flex items-center gap-2 text-xs">
                      {booking.paymentStatus === "paid" ? (
                        <Badge className="bg-green-100 text-green-700 text-xs gap-1">
                          <CreditCard size={10} /> Đã thanh toán
                          {booking.paymentMethod === "bank_transfer" ? " (CK)" : booking.paymentMethod === "momo" ? " (MoMo)" : booking.paymentMethod === "vnpay" ? " (VNPay)" : ""}
                        </Badge>
                      ) : booking.paymentStatus === "pending" ? (
                        <Badge className="bg-amber-100 text-amber-700 text-xs gap-1">
                          <Clock size={10} /> Chờ thanh toán
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-500 text-xs gap-1">
                          <Banknote size={10} /> Chưa thanh toán
                        </Badge>
                      )}
                      {booking.paymentRef && (
                        <span className="font-mono text-muted-foreground">{booking.paymentRef}</span>
                      )}
                    </div>

                    {booking.notes && (
                      <p className="text-xs text-muted-foreground italic">
                        Ghi chú: {booking.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Select
                      value={booking.status}
                      onValueChange={(val) => {
                        if (val) updateStatus(booking.id, val as BookingStatus);
                      }}
                    >
                      <SelectTrigger className="w-[140px] text-xs h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Chờ xác nhận</SelectItem>
                        <SelectItem value="confirmed">Xác nhận</SelectItem>
                        <SelectItem value="completed">Hoàn thành</SelectItem>
                        <SelectItem value="cancelled">Hủy</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => deleteBooking(booking.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className={`rounded-xl p-4 ${color}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs mt-1 opacity-80">{label}</p>
    </div>
  );
}
