import { NextResponse } from "next/server";
import { readContactById, updateContact } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminContactStatusSchema } from "@/lib/validations";
import { MSG } from "@/lib/messages";
import { logAdminAction } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { id } = await params;
    const numericId = parseInt(id, 10);
    const body = await request.json();
    const parsed = adminContactStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }

    const before = await readContactById(numericId);

    const updated = await updateContact(numericId, parsed.data);

    if (!updated) {
      return NextResponse.json(
        { error: MSG.CONTACT_NOT_FOUND },
        { status: 404 }
      );
    }

    await logAdminAction({
      action: "update",
      resource: "contact",
      resourceId: updated.id,
      before,
      after: updated,
      ip: getClientIp(request),
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: MSG.CONTACT_UPDATE_FAILED },
      { status: 500 }
    );
  }
}
