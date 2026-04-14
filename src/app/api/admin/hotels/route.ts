import { NextResponse } from "next/server";
import { readHotels, writeHotel, slugify } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminHotelSchema, sanitizeObject } from "@/lib/validations";
import { invalidateHotel } from "@/lib/cache";
import { MSG } from "@/lib/messages";
import { logAdminAction } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const hotels = await readHotels();
    return NextResponse.json(hotels);
  } catch (error) {
    console.error("Failed to read hotels:", error);
    return NextResponse.json(
      { error: MSG.HOTEL_READ_FAILED },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const body = await request.json();
    const parsed = adminHotelSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    const newHotel = await writeHotel({
      ...data,
      slug: data.slug || slugify(data.name),
    });

    invalidateHotel(newHotel.slug);

    await logAdminAction({
      action: "create",
      resource: "hotel",
      resourceId: newHotel.id,
      after: newHotel,
      ip: getClientIp(request),
    });

    return NextResponse.json(newHotel, { status: 201 });
  } catch (error) {
    console.error("Failed to create hotel:", error);
    return NextResponse.json(
      { error: MSG.HOTEL_CREATE_FAILED },
      { status: 500 }
    );
  }
}
