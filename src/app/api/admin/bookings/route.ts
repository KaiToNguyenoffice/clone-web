import { NextResponse } from "next/server";
import { readBookings, readBookingsPaginated } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { parsePagination, paginatedResponse } from "@/lib/pagination";
import { MSG } from "@/lib/messages";

/**
 * Admin bookings list.
 *
 * Pagination is opt-in via `?page=`. If the client passes `?page=` the
 * response is `{ data, total, page, pageSize, totalPages }`; otherwise
 * the handler falls back to the old shape (raw `Booking[]`) so existing
 * admin pages that call `fetch('/api/admin/bookings')` keep working
 * without a client-side rewrite.
 */
export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = parsePagination(request.url);

    if (params.isPaginated) {
      const { data, total } = await readBookingsPaginated({
        skip: params.skip,
        take: params.take,
      });
      return NextResponse.json(paginatedResponse(data, total, params));
    }

    const bookings = await readBookings();
    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Failed to read bookings:", error);
    return NextResponse.json(
      { error: MSG.BOOKINGS_LOAD_FAILED },
      { status: 500 }
    );
  }
}
