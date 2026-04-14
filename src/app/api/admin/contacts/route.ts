import { NextResponse } from "next/server";
import { readContacts, readContactsPaginated } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { parsePagination, paginatedResponse } from "@/lib/pagination";
import { MSG } from "@/lib/messages";

/**
 * Admin contacts list. Opt-in pagination via `?page=` (same contract as
 * /api/admin/bookings). Legacy callers without `?page=` still receive a
 * raw `Contact[]`.
 */
export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = parsePagination(request.url);

    if (params.isPaginated) {
      const { data, total } = await readContactsPaginated({
        skip: params.skip,
        take: params.take,
      });
      return NextResponse.json(paginatedResponse(data, total, params));
    }

    const contacts = await readContacts();
    return NextResponse.json(contacts);
  } catch {
    return NextResponse.json(
      { error: MSG.CONTACTS_LOAD_FAILED },
      { status: 500 }
    );
  }
}
