"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  CalendarCheck,
  Ship,
  Hotel,
  LogOut,
  Loader2,
  Edit3,
  Check,
  X,
  Lock,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Booking } from "@/types";

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
}

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Edit states
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  // Password change
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/dang-nhap");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;

    fetch("/api/user/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setProfile(data);
          setEditName(data.name || "");
          setEditPhone(data.phone || "");
        }
      })
      .catch(console.error)
      .finally(() => setLoadingProfile(false));

    fetch("/api/user/bookings")
      .then((res) => (res.ok ? res.json() : []))
      .then(setBookings)
      .catch(console.error)
      .finally(() => setLoadingBookings(false));
  }, [status]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setEditError("");

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, phone: editPhone }),
      });

      if (!res.ok) {
        const data = await res.json();
        setEditError(data.error || "Co loi xay ra");
        return;
      }

      const updated = await res.json();
      setProfile((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditing(false);
    } catch {
      setEditError("Co loi xay ra");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setSaving(true);
    setPasswordError("");
    setPasswordSuccess(false);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const data = await res.json();
        setPasswordError(data.error || "Co loi xay ra");
        return;
      }

      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => {
        setChangingPassword(false);
        setPasswordSuccess(false);
      }, 2000);
    } catch {
      setPasswordError("Co loi xay ra");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loadingProfile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!session) return null;

  const statusConfig: Record<string, { label: string; class: string }> = {
    pending: { label: "Cho xac nhan", class: "bg-yellow-100 text-yellow-700" },
    confirmed: { label: "Da xac nhan", class: "bg-teal-100 text-teal-700" },
    completed: { label: "Hoan thanh", class: "bg-blue-100 text-blue-700" },
    cancelled: { label: "Da huy", class: "bg-red-100 text-red-700" },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Tai khoan cua toi</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-100">
                <User className="h-7 w-7 text-teal-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {profile?.name || session.user?.name || "User"}
                </p>
                <p className="text-sm text-gray-500">{session.user?.email}</p>
              </div>
            </div>

            {!editing ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="h-4 w-4 text-gray-400" />
                  {profile?.email}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="h-4 w-4 text-gray-400" />
                  {profile?.phone || "Chua cap nhat"}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock className="h-4 w-4 text-gray-400" />
                  Tham gia:{" "}
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString("vi-VN")
                    : "-"}
                </div>

                <div className="pt-3 space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setEditing(true)}
                  >
                    <Edit3 className="mr-2 h-4 w-4" />
                    Chinh sua thong tin
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setChangingPassword(!changingPassword)}
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    Doi mat khau
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Dang xuat
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {editError && (
                  <p className="text-sm text-red-600">{editError}</p>
                )}
                <div className="space-y-1">
                  <Label className="text-xs">Ho va ten</Label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">So dien thoai</Label>
                  <Input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="bg-teal-600 text-white hover:bg-teal-700"
                  >
                    <Check className="mr-1 h-4 w-4" />
                    Luu
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditing(false)}
                  >
                    <X className="mr-1 h-4 w-4" />
                    Huy
                  </Button>
                </div>
              </div>
            )}

            {/* Password change section */}
            {changingPassword && !editing && (
              <div className="mt-4 space-y-3 border-t pt-4">
                {passwordError && (
                  <p className="text-sm text-red-600">{passwordError}</p>
                )}
                {passwordSuccess && (
                  <p className="text-sm text-teal-600">Doi mat khau thanh cong!</p>
                )}
                <div className="space-y-1">
                  <Label className="text-xs">Mat khau hien tai</Label>
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Mat khau moi</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <Button
                  size="sm"
                  onClick={handleChangePassword}
                  disabled={saving || !currentPassword || !newPassword}
                  className="w-full bg-teal-600 text-white hover:bg-teal-700"
                >
                  Xac nhan doi mat khau
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Booking History */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
            <h2 className="mb-6 text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-teal-600" />
              Lich su dat phong
            </h2>

            {loadingBookings ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="py-12 text-center">
                <CalendarCheck className="mx-auto mb-3 h-12 w-12 text-gray-300" />
                <p className="text-gray-500">Ban chua co don dat phong nao.</p>
                <div className="mt-4 flex justify-center gap-3">
                  <Link href="/du-thuyen">
                    <Button variant="outline" size="sm">
                      <Ship className="mr-2 h-4 w-4" />
                      Xem du thuyen
                    </Button>
                  </Link>
                  <Link href="/khach-san">
                    <Button variant="outline" size="sm">
                      <Hotel className="mr-2 h-4 w-4" />
                      Xem khach san
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => {
                  const sc = statusConfig[b.status] || statusConfig.pending;
                  return (
                    <div
                      key={b.id}
                      className="rounded-xl border border-gray-100 p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {b.type === "cruise" ? (
                              <Ship className="h-4 w-4 text-blue-500" />
                            ) : (
                              <Hotel className="h-4 w-4 text-purple-500" />
                            )}
                            <p className="font-medium text-gray-900 truncate">
                              {b.serviceName}
                            </p>
                          </div>
                          <p className="text-sm text-gray-500">{b.roomName}</p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                            <span>Nhan: {b.checkIn}</span>
                            <span>Tra: {b.checkOut}</span>
                            <span>{b.guests} khach</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.class}`}
                          >
                            {sc.label}
                          </span>
                          <p className="mt-1 text-sm font-semibold text-teal-700">
                            {b.totalPriceDisplay || `${b.totalPrice?.toLocaleString("vi-VN")}d`}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            #{b.id}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
