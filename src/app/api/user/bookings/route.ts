import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth/authOptions";
import { readBookingForAccess, readBookingsByEmail } from "@/lib/data";
import { hashBookingAccessToken } from "@/lib/booking-access";
import { MSG } from "@/lib/messages";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const accessToken = searchParams.get("token");
    const session = await getServerSession(authOptions);

    // Guest fetch requires the opaque access token; authenticated users may fetch their own booking.
    // Indexed PK lookup via findUnique — avoids scanning the whole booking table.
    if (id) {
      const numericId = Number.parseInt(id, 10);
      if (!Number.isFinite(numericId) || numericId < 1) {
        return NextResponse.json({ error: MSG.INVALID_ID }, { status: 400 });
      }
      const booking = await readBookingForAccess(
        numericId,
        accessToken ? hashBookingAccessToken(accessToken) : null,
        session?.user?.id ?? null,
      );
      if (!booking) {
        return NextResponse.json(
          { error: MSG.BOOKING_NOT_FOUND },
          { status: 404 }
        );
      }
      return NextResponse.json(booking);
    }

    // Authenticated: fetch user's bookings. Filter + sort happen in the DB
    // (where customerEmail = ?, order by createdAt desc) rather than loading
    // the full table and filtering in JS.
    if (!session?.user?.email) {
      return NextResponse.json({ error: MSG.UNAUTHORIZED }, { status: 401 });
    }

    const userBookings = await readBookingsByEmail(session.user.email);
    return NextResponse.json(userBookings);
  } catch (error) {
    console.error("User bookings error:", error);
    return NextResponse.json({ error: MSG.SERVER_ERROR }, { status: 500 });
  }
}
