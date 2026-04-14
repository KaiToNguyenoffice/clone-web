import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { MSG } from "@/lib/messages";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const { allowed } = await rateLimit(`reset-pw:${ip}`, { windowMs: 60_000, max: 5 });
  if (!allowed) {
    return NextResponse.json(
      { error: MSG.TOO_MANY_REQUESTS },
      { status: 429 }
    );
  }

  try {
    const { token, password } = await request.json();

    if (!token || typeof token !== "string" || !password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: MSG.PASSWORD_MIN_8 },
        { status: 400 }
      );
    }

    const resetRecord = await prisma.passwordReset.findUnique({ where: { token } });
    if (
      !resetRecord || resetRecord.used || resetRecord.expiresAt < new Date() ||
      !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(resetRecord.token))
    ) {
      return NextResponse.json(
        { error: MSG.RESET_LINK_INVALID },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: resetRecord.email } });
    if (!user) {
      return NextResponse.json({ error: MSG.ACCOUNT_NOT_FOUND }, { status: 404 });
    }

    const hashedPassword = await hashPassword(password);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await prisma.passwordReset.update({
      where: { id: resetRecord.id },
      data: { used: true },
    });

    return NextResponse.json({ message: MSG.PASSWORD_UPDATED });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: MSG.SERVER_ERROR }, { status: 500 });
  }
}
