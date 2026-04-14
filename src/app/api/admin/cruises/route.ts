import { NextResponse } from "next/server";
import { readCruises, writeCruise, slugify } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminCruiseSchema, sanitizeObject } from "@/lib/validations";
import { invalidateCruise } from "@/lib/cache";
import { MSG } from "@/lib/messages";
import { logAdminAction } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const cruises = await readCruises();
    return NextResponse.json(cruises);
  } catch (error) {
    console.error("Failed to read cruises:", error);
    return NextResponse.json(
      { error: MSG.CRUISE_READ_FAILED },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const body = await request.json();
    const parsed = adminCruiseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    const newCruise = await writeCruise({
      ...data,
      slug: data.slug || slugify(data.name),
    });

    // Bust detail-page caches: a new record means the related-cruises
    // strip on every other detail page is now stale.
    invalidateCruise(newCruise.slug);

    await logAdminAction({
      action: "create",
      resource: "cruise",
      resourceId: newCruise.id,
      after: newCruise,
      ip: getClientIp(request),
    });

    return NextResponse.json(newCruise, { status: 201 });
  } catch (error) {
    console.error("Failed to create cruise:", error);
    return NextResponse.json(
      { error: MSG.CRUISE_CREATE_FAILED },
      { status: 500 }
    );
  }
}
