"use client";

import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Lỗi khi gửi liên hệ");
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Không thể gửi liên hệ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-teal-100 mb-4">
            <CheckCircle2 size={40} className="text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Gửi liên hệ thành công!
          </h2>
          <p className="text-gray-500 mb-6">
            Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi trong vòng 24 giờ
            qua email hoặc số điện thoại bạn đã cung cấp.
          </p>
          <Button
            onClick={() => {
              setSuccess(false);
              setForm({ name: "", email: "", phone: "", subject: "", message: "" });
            }}
            variant="outline"
          >
            Gửi liên hệ khác
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50">
      {/* Hero */}
      <div className="bg-teal-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Liên hệ với chúng tôi</h1>
          <p className="text-teal-100 max-w-xl mx-auto">
            Bạn cần hỗ trợ hoặc có câu hỏi? Hãy liên hệ với đội ngũ Mixivivu
            - chúng tôi luôn sẵn sàng giúp đỡ bạn.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact info cards */}
          <div className="space-y-4">
            <InfoCard
              icon={<Phone size={22} className="text-teal-600" />}
              title="Hotline"
              value="0922 222 016"
              sub="Thứ 2 - Chủ nhật, 8:00 - 22:00"
            />
            <InfoCard
              icon={<Mail size={22} className="text-teal-600" />}
              title="Email"
              value="info@mixivivu.com"
              sub="Phản hồi trong vòng 24 giờ"
            />
            <InfoCard
              icon={<MapPin size={22} className="text-teal-600" />}
              title="Văn phòng"
              value="Tầng 7, số 25, ngõ 38 Yên Lãng"
              sub="Láng Hạ, Đống Đa, Hà Nội"
            />
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 p-6 md:p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Gửi tin nhắn cho chúng tôi
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Họ và tên <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Nguyễn Văn A"
                      value={form.name}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      Số điện thoại <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="0912 345 678"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">
                    Chủ đề <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="subject"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Chọn chủ đề...</option>
                    <option value="Đặt du thuyền">Đặt du thuyền</option>
                    <option value="Đặt khách sạn">Đặt khách sạn</option>
                    <option value="Hỗ trợ đơn hàng">Hỗ trợ đơn hàng</option>
                    <option value="Hợp tác doanh nghiệp">Hợp tác doanh nghiệp</option>
                    <option value="Góp ý / Khiếu nại">Góp ý / Khiếu nại</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">
                    Nội dung <span className="text-red-500">*</span>
                  </Label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Mô tả chi tiết yêu cầu của bạn..."
                    value={form.message}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                </div>

                {error && (
                  <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white px-8"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Gửi liên hệ
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  value,
  sub,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm ring-1 ring-gray-200">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="text-sm text-gray-700 mt-0.5">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
      </div>
    </div>
  );
}
