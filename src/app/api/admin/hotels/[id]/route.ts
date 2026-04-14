import { NextResponse } from "next/server";
import { readHotelById, updateHotel, deleteHotel } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminHotelSchema, sanitizeObject } from "@/lib/validations";
import { invalidateHotel } from "@/lib/cache";
import { MSG } from "@/lib/messages";
import { logAdminAction } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { id } = await params;
    const hotel = await readHotelById(Number(id));

    if (!hotel) {
      return NextResponse.json({ error: MSG.HOTEL_NOT_FOUND }, { status: 404 });
    }

    return NextResponse.json(hotel);
  } catch (error) {
    console.error("Failed to read hotel:", error);
    return NextResponse.json(
      { error: MSG.HOTEL_READ_FAILED },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { id } = await params;
    const body = await request.json();
    const parsed = adminHotelSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    const before = await readHotelById(Number(id));

    const updatedHotel = await updateHotel(Number(id), data);

    if (!updatedHotel) {
      return NextResponse.json({ error: MSG.HOTEL_NOT_FOUND }, { status: 404 });
    }

    invalidateHotel(updatedHotel.slug);

    await logAdminAction({
      action: "update",
      resource: "hotel",
      resourceId: updatedHotel.id,
      before,
      after: updatedHotel,
      ip: getClientIp(request),
    });

    return NextResponse.json(updatedHotel);
  } catch (error) {
    console.error("Failed to update hotel:", error);
    return NextResponse.json(
      { error: MSG.HOTEL_UPDATE_FAILED },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { id } = await params;

    // Need the slug for the per-slug invalidation tag; the "hotel" set
    // tag alone would also work, but this is cheaper downstream.
    const existing = await readHotelById(Number(id));

    await deleteHotel(Number(id));

    invalidateHotel(existing?.slug);

    await logAdminAction({
      action: "delete",
      resource: "hotel",
      resourceId: id,
      before: existing,
      ip: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete hotel:", error);
    return NextResponse.json(
      { error: MSG.HOTEL_DELETE_FAILED },
      { status: 500 }
    );
  }
}
