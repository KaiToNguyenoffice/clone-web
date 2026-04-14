import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth/authOptions";
import { readBookingById, readBookingsByEmail } from "@/lib/data";
import { MSG } from "@/lib/messages";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    // Public: fetch single booking by ID (for payment page).
    // Indexed PK lookup via findUnique — avoids scanning the whole booking table.
    if (id) {
      const numericId = Number.parseInt(id, 10);
      if (!Number.isFinite(numericId) || numericId < 1) {
        return NextResponse.json({ error: MSG.INVALID_ID }, { status: 400 });
      }
      const booking = await readBookingById(numericId);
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
    const session = await getServerSession(authOptions);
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
