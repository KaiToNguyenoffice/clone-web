"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CreditCard, Building2, Smartphone, Banknote, CheckCircle2, Loader2, ArrowLeft,
  Copy, Clock, AlertCircle, Ship, Hotel,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Booking } from "@/types";

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 size={32} className="animate-spin text-teal-600" /></div>}>
      <PaymentContent />
    </Suspense>
  );
}

const METHODS = [
  { id: "bank_transfer" as const, name: "Chuyển khoản ngân hàng", icon: Building2, desc: "Chuyển khoản qua tài khoản ngân hàng" },
  { id: "momo" as const, name: "Ví MoMo", icon: Smartphone, desc: "Thanh toán qua ví điện tử MoMo" },
  { id: "vnpay" as const, name: "VNPay", icon: CreditCard, desc: "Thanh toán qua cổng VNPay (ATM/Visa/QR)" },
  { id: "cash" as const, name: "Thanh toán sau", icon: Banknote, desc: "Thanh toán khi nhận phòng" },
];

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get("bookingId");
  const accessToken = searchParams.get("token");
  const tokenQuery = accessToken ? `&token=${encodeURIComponent(accessToken)}` : "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [paymentInfo, setPaymentInfo] = useState<Record<string, unknown> | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!bookingId) { setError("Khong tim thay ma dat phong"); setLoading(false); return; }
    fetch(`/api/user/bookings?id=${bookingId}${tokenQuery}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) { setError(data.error); }
        else { setBooking(data); if (data.paymentStatus === "paid") setPaid(true); }
      })
      .catch(() => setError("Loi khi tai thong tin"))
      .finally(() => setLoading(false));
  }, [bookingId, tokenQuery]);

  const handleSelectMethod = async (method: string) => {
    if (method === "cash") {
      setSelectedMethod("cash");
      setPaymentInfo({ note: "Ban se thanh toan khi nhan phong. Don dat phong da duoc ghi nhan." });
      return;
    }
    setProcessing(true);
    setError("");
    try {
      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: Number(bookingId), method, accessToken }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSelectedMethod(method);
      setPaymentInfo(data);
    } catch {
      setError("Loi ket noi");
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentInfo?.paymentRef) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: Number(bookingId), paymentRef: paymentInfo.paymentRef, accessToken }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      // Backend no longer auto-marks bookings as paid — it records the
      // customer's claim and waits for admin/gateway verification. The
      // booking only flips to `paid` via a signed gateway callback or
      // manual admin confirmation.
      if (data.alreadyPaid) {
        setPaid(true);
      } else if (data.awaitingVerification) {
        setAwaitingVerification(true);
      } else {
        setPaid(true);
      }
    } catch {
      setError("Loi xac nhan thanh toan");
    } finally {
      setProcessing(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 size={32} className="animate-spin text-teal-600" /></div>;

  if (error && !booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <AlertCircle size={48} className="text-red-400" />
        <p className="text-lg text-gray-600">{error}</p>
        <Link href="/"><Button variant="outline"><ArrowLeft size={16} className="mr-2" />Ve trang chu</Button></Link>
      </div>
    );
  }

  if (paid) {
    return (
      <div className="min-h-screen bg-gray-50/50 py-10 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h1>
          <p className="text-muted-foreground mb-6">Đơn đặt phòng #{bookingId} đã được xác nhận.</p>
          <div className="flex gap-3 justify-center">
            <Link href={`/dat-phong/xac-nhan?id=${bookingId}${tokenQuery}`}>
              <Button variant="outline" className="bg-transparent">Xem đơn đặt phòng</Button>
            </Link>
            <Link href="/">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">Về trang chủ</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (awaitingVerification) {
    return (
      <div className="min-h-screen bg-gray-50/50 py-10 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 mb-4">
            <Clock size={40} className="text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Đã ghi nhận thanh toán</h1>
          <p className="text-muted-foreground mb-2">Đơn đặt phòng #{bookingId} đang chờ đối soát.</p>
          <p className="text-sm text-muted-foreground mb-6">
            Chúng tôi sẽ xác nhận trong 1-2 giờ làm việc sau khi đối chiếu sao kê ngân hàng. Bạn sẽ nhận email xác nhận khi đơn được kích hoạt.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href={`/dat-phong/xac-nhan?id=${bookingId}${tokenQuery}`}>
              <Button variant="outline" className="bg-transparent">Xem đơn đặt phòng</Button>
            </Link>
            <Link href="/">
              <Button className="bg-teal-600 hover:bg-teal-700 text-white">Về trang chủ</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ServiceIcon = booking?.type === "cruise" ? Ship : Hotel;

  return (
    <div className="min-h-screen bg-gray-50/50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <CreditCard size={24} className="text-teal-600" />
          Thanh toán đơn đặt phòng
        </h1>

        {/* Booking summary */}
        {booking && (
          <div className="bg-white rounded-xl ring-1 ring-gray-200 p-5 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
                <ServiceIcon size={20} className="text-teal-600" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-gray-900">{booking.serviceName}</h2>
                <p className="text-sm text-muted-foreground">{booking.roomName}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span>{booking.checkIn} → {booking.checkOut}</span>
                  <span>{booking.guests} khách</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Tổng tiền</p>
                <p className="text-lg font-bold text-teal-700">{booking.totalPriceDisplay}đ</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 rounded-lg p-3 mb-4 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Method selection */}
        {!paymentInfo && selectedMethod !== "cash" && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">Chọn phương thức thanh toán</h3>
            {METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => handleSelectMethod(m.id)}
                disabled={processing}
                className="w-full flex items-center gap-4 bg-white rounded-xl ring-1 ring-gray-200 p-4 hover:ring-teal-300 hover:bg-teal-50/50 transition-all text-left disabled:opacity-50"
              >
                <div className="w-12 h-12 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
                  <m.icon size={24} className="text-teal-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{m.name}</p>
                  <p className="text-sm text-muted-foreground">{m.desc}</p>
                </div>
                {processing && <Loader2 size={20} className="animate-spin text-teal-600" />}
              </button>
            ))}
          </div>
        )}

        {/* Cash payment */}
        {selectedMethod === "cash" && (
          <div className="bg-white rounded-xl ring-1 ring-gray-200 p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 mb-4">
              <Banknote size={32} className="text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Thanh toán khi nhận phòng</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Đơn đặt phòng đã được ghi nhận. Bạn sẽ thanh toán trực tiếp khi check-in.
            </p>
            <div className="flex gap-3 justify-center">
              <Link href={`/dat-phong/xac-nhan?id=${bookingId}${tokenQuery}`}>
                <Button className="bg-teal-600 hover:bg-teal-700 text-white">Xem đơn đặt phòng</Button>
              </Link>
            </div>
          </div>
        )}

        {/* Bank transfer details */}
        {selectedMethod === "bank_transfer" && paymentInfo && (
          <div className="bg-white rounded-xl ring-1 ring-gray-200 p-6 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={20} className="text-teal-600" />
              Thông tin chuyển khoản
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <InfoLine label="Ngân hàng" value={paymentInfo.bankName as string} />
              <InfoLine label="Số tài khoản" value={paymentInfo.accountNumber as string} copyable onCopy={copyText} />
              <InfoLine label="Chủ tài khoản" value={paymentInfo.accountHolder as string} />
              <InfoLine label="Số tiền" value={`${paymentInfo.amountDisplay}đ`} highlight />
              <InfoLine label="Nội dung CK" value={paymentInfo.content as string} copyable onCopy={copyText} />
            </div>
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
              <Clock size={16} />
              <span>Vui lòng chuyển khoản trong 30 phút. Đơn sẽ tự hủy nếu không nhận được thanh toán.</span>
            </div>
            {copied && <p className="text-xs text-teal-600 text-center">Đã sao chép!</p>}
            <Button onClick={handleConfirmPayment} disabled={processing} className="w-full bg-teal-600 hover:bg-teal-700 text-white">
              {processing ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
              Tôi đã chuyển khoản
            </Button>
          </div>
        )}

        {/* MoMo details */}
        {selectedMethod === "momo" && paymentInfo && (
          <div className="bg-white rounded-xl ring-1 ring-gray-200 p-6 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Smartphone size={20} className="text-pink-500" />
              Thanh toán MoMo
            </h3>
            <div className="bg-pink-50 rounded-lg p-4 space-y-3">
              <InfoLine label="Số MoMo" value={paymentInfo.momoPhone as string} copyable onCopy={copyText} />
              <InfoLine label="Tên" value={paymentInfo.momoName as string} />
              <InfoLine label="Số tiền" value={`${paymentInfo.amountDisplay}đ`} highlight />
              <InfoLine label="Nội dung" value={paymentInfo.content as string} copyable onCopy={copyText} />
            </div>
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
              <Clock size={16} />
              <span>Vui lòng thanh toán trong 15 phút.</span>
            </div>
            {copied && <p className="text-xs text-teal-600 text-center">Đã sao chép!</p>}
            <Button onClick={handleConfirmPayment} disabled={processing} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
              {processing ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
              Tôi đã thanh toán
            </Button>
          </div>
        )}

        {/* VNPay */}
        {selectedMethod === "vnpay" && paymentInfo && (
          <div className="bg-white rounded-xl ring-1 ring-gray-200 p-6 space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard size={20} className="text-blue-600" />
              Thanh toán VNPay
            </h3>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">Mã giao dịch</p>
              <p className="font-mono font-bold text-lg text-blue-700">{paymentInfo.paymentRef as string}</p>
              <p className="mt-2 text-sm text-muted-foreground">Số tiền: <strong className="text-blue-700">{paymentInfo.amountDisplay as string}đ</strong></p>
            </div>
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg p-3">
              <Clock size={16} />
              <span>Trong thực tế, bạn sẽ được chuyển đến cổng thanh toán VNPay.</span>
            </div>
            <Button onClick={handleConfirmPayment} disabled={processing} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              {processing ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
              Xác nhận đã thanh toán
            </Button>
          </div>
        )}

        {/* Back button */}
        {!paid && (
          <div className="mt-6 text-center">
            {selectedMethod && selectedMethod !== "cash" ? (
              <button
                onClick={() => { setSelectedMethod(""); setPaymentInfo(null); setError(""); }}
                className="text-sm text-teal-600 hover:text-teal-700 underline"
              >
                Chọn phương thức khác
              </button>
            ) : (
              <Link href={`/dat-phong/xac-nhan?id=${bookingId}${tokenQuery}`} className="text-sm text-muted-foreground hover:text-teal-600 underline">
                Quay lại đơn đặt phòng
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoLine({ label, value, highlight, copyable, onCopy }: {
  label: string; value: string; highlight?: boolean; copyable?: boolean; onCopy?: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-sm ${highlight ? "font-bold text-teal-700" : "font-medium text-gray-900"}`}>{value}</span>
        {copyable && onCopy && (
          <button onClick={() => onCopy(value)} className="text-gray-400 hover:text-teal-600 transition-colors">
            <Copy size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
