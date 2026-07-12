import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth/authOptions";
import { writeBooking } from "@/lib/data";
import { sendBookingConfirmation } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { requireSameOrigin } from "@/lib/csrf";
import { bookingSchema, sanitizeObject } from "@/lib/validations";
import { MSG } from "@/lib/messages";
import { createBookingAccessToken, hashBookingAccessToken } from "@/lib/booking-access";


export async function POST(request: Request) {
  try {
    const csrfBlocked = requireSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const ip = getClientIp(request);
    const rl = await rateLimit(`booking:${ip}`, { windowMs: 60_000, max: 5 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: MSG.TOO_MANY_REQUESTS },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data);
    const session = await getServerSession(authOptions);
    const accessToken = createBookingAccessToken();

    const newBooking = await writeBooking({
      ...data,
      customerId: session?.user?.id ?? null,
      accessTokenHash: hashBookingAccessToken(accessToken),
      status: "pending",
      paymentMethod: "",
      paymentStatus: "unpaid",
      paymentRef: "",
      paidAt: null,
    });

    // Send confirmation email (fire-and-forget)
    sendBookingConfirmation({
      customerName: newBooking.customerName,
      customerEmail: newBooking.customerEmail,
      serviceName: newBooking.serviceName,
      roomName: newBooking.roomName,
      checkIn: newBooking.checkIn,
      checkOut: newBooking.checkOut,
      guests: newBooking.guests,
      totalPriceDisplay: newBooking.totalPriceDisplay,
      type: newBooking.type,
      bookingId: newBooking.id,
    });

    return NextResponse.json({ ...newBooking, accessToken }, { status: 201 });
  } catch (error) {
    console.error("Failed to create booking:", error);
    return NextResponse.json(
      { error: MSG.BOOKING_CREATE_FAILED },
      { status: 500 }
    );
  }
}
