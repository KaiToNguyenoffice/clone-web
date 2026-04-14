"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Co loi xay ra");
      } else {
        setSent(true);
      }
    } catch {
      setError("Khong the ket noi den may chu");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-teal-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Kiem tra email cua ban</h1>
          <p className="text-muted-foreground mb-6">
            Neu tai khoan voi email <strong>{email}</strong> ton tai, ban se nhan duoc lien ket dat lai mat khau trong vai phut.
          </p>
          <Link href="/dang-nhap">
            <Button variant="outline" className="rounded-full">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lai dang nhap
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">Quen mat khau</h1>
          <p className="text-muted-foreground text-sm text-center mb-6">
            Nhap email cua ban de nhan lien ket dat lai mat khau
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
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
              {loading ? "Dang gui..." : "Gui lien ket dat lai"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/dang-nhap" className="text-sm text-teal-600 hover:text-teal-700">
              <ArrowLeft className="inline h-3 w-3 mr-1" />
              Quay lai dang nhap
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
