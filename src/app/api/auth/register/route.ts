import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { requireSameOrigin } from "@/lib/csrf";
import { registerSchema, sanitize } from "@/lib/validations";
import { MSG } from "@/lib/messages";

export async function POST(request: Request) {
  try {
    const csrfBlocked = requireSameOrigin(request);
    if (csrfBlocked) return csrfBlocked;

    const ip = getClientIp(request);
    const rl = await rateLimit(`register:${ip}`, { windowMs: 60_000, max: 5 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: MSG.TOO_MANY_REQUESTS },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const { email, password, phone } = parsed.data;
    const name = sanitize(parsed.data.name);

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: MSG.EMAIL_IN_USE },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: "user",
      },
    });

    return NextResponse.json(
      { id: user.id, name: user.name, email: user.email },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: MSG.REGISTER_FAILED },
      { status: 500 }
    );
  }
}
