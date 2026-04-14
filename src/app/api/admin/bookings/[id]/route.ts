import { NextResponse } from "next/server";
import { readBookingById, updateBooking } from "@/lib/data";
import { sendStatusChangeNotification } from "@/lib/email";
import { requireAdmin } from "@/lib/api-auth";
import { adminBookingStatusSchema } from "@/lib/validations";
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
    const parsed = adminBookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }

    // Read current booking to check old status before update
    const existing = await readBookingById(numericId);

    if (!existing) {
      return NextResponse.json(
        { error: MSG.BOOKING_NOT_FOUND },
        { status: 404 }
      );
    }

    const oldStatus = existing.status;
    const updated = await updateBooking(numericId, parsed.data);

    // Send email if status changed
    if (parsed.data.status && parsed.data.status !== oldStatus && updated.customerEmail) {
      sendStatusChangeNotification({
        customerName: updated.customerName,
        customerEmail: updated.customerEmail,
        serviceName: updated.serviceName,
        roomName: updated.roomName,
        checkIn: updated.checkIn,
        checkOut: updated.checkOut,
        guests: updated.guests,
        totalPriceDisplay: updated.totalPriceDisplay,
        type: updated.type,
        bookingId: updated.id,
        newStatus: parsed.data.status,
      });
    }

    await logAdminAction({
      action: "update",
      resource: "booking",
      resourceId: updated.id,
      before: existing,
      after: updated,
      ip: getClientIp(request),
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Failed to update booking:", error);
    return NextResponse.json(
      { error: MSG.BOOKING_UPDATE_FAILED },
      { status: 500 }
    );
  }
}
