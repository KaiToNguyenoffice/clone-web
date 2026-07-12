import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { requireSameOrigin } from "@/lib/csrf";
import { sendStatusChangeNotification } from "@/lib/email";
import { MSG, paymentClaimNote } from "@/lib/messages";
import { z } from "zod";
import { hashBookingAccessToken } from "@/lib/booking-access";

/**
 * Two legitimate callers for this endpoint:
 *
 *   1. The customer pressing "Tôi đã chuyển khoản" after a bank transfer.
 *      They do NOT prove any money moved — the request is just a claim.
 *      We record the claim and flag the booking for admin verification;
 *      we must never auto-mark `paymentStatus = "paid"` on their word.
 *
 *   2. A payment gateway (MoMo / VNPay) webhook callback. Those are
 *      authenticated by an HMAC signature over `bookingId|paymentRef`
 *      using PAYMENT_WEBHOOK_SECRET. A valid signature is the only path
 *      that immediately marks the booking paid + confirmed.
 *
 * Before this change the endpoint blindly set paymentStatus=paid and
 * status=confirmed based on knowledge of (bookingId, paymentRef) — both
 * values are returned to the customer when they create the payment, so
 * that was effectively "mark myself paid" for free.
 */

const verifySchema = z.object({
  bookingId: z.number().int().min(1),
  paymentRef: z.string().min(1),
  accessToken: z.string().min(32).max(200).optional(),
});

/**
 * HMAC-SHA256 over `bookingId|paymentRef`. Gateways call with this as
 * `x-payment-signature` (hex). Timing-safe compare.
 */
function verifySignature(
  bookingId: number,
  paymentRef: string,
  signatureHex: string
): boolean {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${bookingId}|${paymentRef}`)
    .digest("hex");
  try {
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(signatureHex, "hex");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    // Rate-limit first, cheapest rejection path
    const ip = getClientIp(request);
    const rl = await rateLimit(`verify:${ip}`, { windowMs: 60_000, max: 10 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: MSG.TOO_MANY_REQUESTS },
        { status: 429 }
      );
    }

    const signatureHex = request.headers.get("x-payment-signature");
    const isGatewayCallback = Boolean(signatureHex);

    // CSRF check only applies to user-initiated flow (browser). Gateway
    // callbacks come from a server and have no Origin header; they are
    // authenticated by the HMAC signature instead.
    if (!isGatewayCallback) {
      const csrfBlocked = requireSameOrigin(request);
      if (csrfBlocked) return csrfBlocked;
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const { bookingId, paymentRef, accessToken } = parsed.data;

    const booking = isGatewayCallback
      ? await prisma.booking.findUnique({ where: { id: bookingId } })
      : accessToken
        ? await prisma.booking.findFirst({
            where: {
              id: bookingId,
              paymentRef,
              accessTokenHash: hashBookingAccessToken(accessToken),
            },
          })
        : null;
    if (!booking || booking.paymentRef !== paymentRef) {
      return NextResponse.json(
        { error: MSG.PAYMENT_INFO_INVALID },
        { status: 400 }
      );
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json({
        alreadyPaid: true,
        message: MSG.PAYMENT_ALREADY_PAID,
      });
    }

    // -------------------------------------------------------------------
    // Gateway callback path — HMAC-verified, actually marks as paid.
    // -------------------------------------------------------------------
    if (isGatewayCallback) {
      if (!verifySignature(bookingId, paymentRef, signatureHex!)) {
        return NextResponse.json(
          { error: MSG.PAYMENT_SIGNATURE_INVALID },
          { status: 401 }
        );
      }

      const updated = await prisma.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: "paid",
          status: "confirmed",
          paidAt: new Date(),
        },
      });

      if (updated.customerEmail) {
        sendStatusChangeNotification({
          customerName: updated.customerName,
          customerEmail: updated.customerEmail,
          serviceName: updated.serviceName,
          roomName: updated.roomName,
          checkIn: updated.checkIn,
          checkOut: updated.checkOut,
          guests: updated.guests,
          totalPriceDisplay: updated.totalPriceDisplay,
          type: updated.type,
          bookingId: updated.id,
          newStatus: "confirmed",
        });
      }

      return NextResponse.json({
        success: true,
        message: MSG.PAYMENT_CONFIRMED_BY_GATEWAY,
        bookingId,
        paymentRef,
      });
    }

    // -------------------------------------------------------------------
    // User-initiated path — "Tôi đã chuyển khoản". Record the claim; DO
    // NOT mark paid. paymentStatus moves from "pending" to "pending" (we
    // rely on admin or gateway callback to flip to "paid").
    // -------------------------------------------------------------------
    const claimNote = paymentClaimNote(paymentRef, new Date().toISOString());
    const mergedNotes = booking.notes
      ? `${booking.notes}\n${claimNote}`
      : claimNote;

    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        paymentStatus: "pending",
        notes: mergedNotes,
      },
    });

    return NextResponse.json({
      success: true,
      awaitingVerification: true,
      message: MSG.PAYMENT_AWAITING_VERIFICATION,
      bookingId,
      paymentRef,
    });
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.json(
      { error: MSG.PAYMENT_VERIFY_FAILED },
      { status: 500 }
    );
  }
}
