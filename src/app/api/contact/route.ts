import { NextResponse } from "next/server";
import { writeContact } from "@/lib/data";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { requireSameOrigin } from "@/lib/csrf";
import { contactSchema, sanitizeObject } from "@/lib/validations";
import { MSG } from "@/lib/messages";


export async function POST(request: Request) {
  try {
    const csrfBlocked = requireSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const ip = getClientIp(request);
    const rl = await rateLimit(`contact:${ip}`, { windowMs: 60_000, max: 5 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: MSG.TOO_MANY_REQUESTS },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const { name, email, phone, subject, message } = sanitizeObject(parsed.data);

    const newContact = await writeContact({
      name,
      email,
      phone,
      subject,
      message,
      status: "new",
    });

    return NextResponse.json(newContact, { status: 201 });
  } catch (error) {
    console.error("Failed to create contact:", error);
    return NextResponse.json(
      { error: MSG.CONTACT_SEND_FAILED },
      { status: 500 }
    );
  }
}
