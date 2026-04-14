"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

function ResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="text-center">
        <XCircle className="mx-auto h-16 w-16 text-red-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Lien ket khong hop le</h1>
        <p className="text-muted-foreground mb-6">Lien ket dat lai mat khau khong hop le hoac da het han.</p>
        <Link href="/quen-mat-khau">
          <Button variant="outline" className="rounded-full">Yeu cau lien ket moi</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Mat khau phai co it nhat 6 ky tu");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mat khau xac nhan khong khop");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Co loi xay ra");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Khong the ket noi den may chu");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-teal-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dat lai mat khau thanh cong</h1>
        <p className="text-muted-foreground mb-6">Ban co the dang nhap voi mat khau moi.</p>
        <Link href="/dang-nhap">
          <Button className="bg-teal-600 hover:bg-teal-700 text-white rounded-full">
            Dang nhap
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">Dat lai mat khau</h1>
        <p className="text-muted-foreground text-sm text-center mb-6">Nhap mat khau moi cua ban</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mat khau moi</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="It nhat 6 ky tu"
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Xac nhan mat khau</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhap lai mat khau"
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-full"
          >
            {loading ? "Dang xu ly..." : "Dat lai mat khau"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <Suspense fallback={<div className="text-center text-muted-foreground">Dang tai...</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
