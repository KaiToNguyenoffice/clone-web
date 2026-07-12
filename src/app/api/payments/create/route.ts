import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { requireSameOrigin } from "@/lib/csrf";
import { MSG } from "@/lib/messages";
import { hashBookingAccessToken } from "@/lib/booking-access";
import { z } from "zod";

const paymentSchema = z.object({
  bookingId: z.number().int().min(1),
  method: z.enum(["bank_transfer", "momo", "vnpay"]),
  accessToken: z.string().min(32).max(200),
});

export async function POST(request: Request) {
  try {
    const csrfBlocked = requireSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const ip = getClientIp(request);
    const rl = await rateLimit(`payment:${ip}`, { windowMs: 60_000, max: 10 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: MSG.TOO_MANY_REQUESTS },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }

    const { bookingId, method, accessToken } = parsed.data;

    const booking = await prisma.booking.findFirst({ where: { id: bookingId, accessTokenHash: hashBookingAccessToken(accessToken) } });
    if (!booking) {
      return NextResponse.json({ error: MSG.BOOKING_NOT_FOUND }, { status: 404 });
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json({ error: MSG.PAYMENT_ALREADY_PAID }, { status: 400 });
    }

    // Generate unique payment reference
    const paymentRef = `MXV-${Date.now()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    // Update booking with payment info
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        paymentMethod: method,
        paymentStatus: "pending",
        paymentRef,
      },
    });

    // Build payment response based on method
    let paymentInfo: Record<string, unknown> = { paymentRef };

    if (method === "bank_transfer") {
      paymentInfo = {
        ...paymentInfo,
        bankName: "Vietcombank",
        accountNumber: "1234567890",
        accountHolder: "CONG TY TNHH MIXIVIVU",
        amount: booking.totalPrice,
        amountDisplay: booking.totalPriceDisplay,
        // Bank transfer descriptions: keep unaccented ASCII so it survives
        // banking gateways that strip Vietnamese diacritics.
        content: `Thanh toan ${paymentRef}`,
      };
    } else if (method === "momo") {
      paymentInfo = {
        ...paymentInfo,
        momoPhone: "0912345678",
        momoName: "MIXIVIVU",
        amount: booking.totalPrice,
        amountDisplay: booking.totalPriceDisplay,
        content: `Thanh toan ${paymentRef}`,
        // In production: generate MoMo QR via API
        qrData: `momo://payment?amount=${booking.totalPrice}&message=Thanh+toan+${paymentRef}`,
      };
    } else if (method === "vnpay") {
      paymentInfo = {
        ...paymentInfo,
        amount: booking.totalPrice,
        amountDisplay: booking.totalPriceDisplay,
        // In production: redirect to VNPay gateway
        // For demo: simulate a VNPay-like checkout URL
        checkoutUrl: `/thanh-toan?bookingId=${bookingId}&ref=${paymentRef}&method=vnpay`,
      };
    }

    return NextResponse.json({
      success: true,
      method,
      bookingId,
      ...paymentInfo,
    });
  } catch (error) {
    console.error("Payment create error:", error);
    return NextResponse.json(
      { error: MSG.PAYMENT_CREATE_FAILED },
      { status: 500 }
    );
  }
}
