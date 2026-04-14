import { NextResponse } from "next/server";
import { readCruiseById, updateCruise, deleteCruise } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminCruiseSchema, sanitizeObject } from "@/lib/validations";
import { invalidateCruise } from "@/lib/cache";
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
    const cruise = await readCruiseById(Number(id));

    if (!cruise) {
      return NextResponse.json({ error: MSG.CRUISE_NOT_FOUND }, { status: 404 });
    }

    return NextResponse.json(cruise);
  } catch (error) {
    console.error("Failed to read cruise:", error);
    return NextResponse.json(
      { error: MSG.CRUISE_READ_FAILED },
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
    const parsed = adminCruiseSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    // Snapshot the pre-update state for the audit log before mutating.
    const before = await readCruiseById(Number(id));

    const updatedCruise = await updateCruise(Number(id), data);

    if (!updatedCruise) {
      return NextResponse.json({ error: MSG.CRUISE_NOT_FOUND }, { status: 404 });
    }

    invalidateCruise(updatedCruise.slug);

    await logAdminAction({
      action: "update",
      resource: "cruise",
      resourceId: updatedCruise.id,
      before,
      after: updatedCruise,
      ip: getClientIp(request),
    });

    return NextResponse.json(updatedCruise);
  } catch (error) {
    console.error("Failed to update cruise:", error);
    return NextResponse.json(
      { error: MSG.CRUISE_UPDATE_FAILED },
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

    // Fetch the row first so we can invalidate the per-slug cache tag and
    // capture the pre-delete snapshot for the audit log.
    const existing = await readCruiseById(Number(id));

    await deleteCruise(Number(id));

    invalidateCruise(existing?.slug);

    await logAdminAction({
      action: "delete",
      resource: "cruise",
      resourceId: id,
      before: existing,
      ip: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete cruise:", error);
    return NextResponse.json(
      { error: MSG.CRUISE_DELETE_FAILED },
      { status: 500 }
    );
  }
}
