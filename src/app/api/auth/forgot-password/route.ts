import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { MSG } from "@/lib/messages";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const { allowed } = await rateLimit(`forgot-pw:${ip}`, { windowMs: 60_000, max: 3 });
  if (!allowed) {
    return NextResponse.json(
      { error: MSG.TOO_MANY_REQUESTS },
      { status: 429 }
    );
  }

  try {
    const { email } = await request.json();
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: MSG.EMAIL_REQUIRED }, { status: 400 });
    }

    // Always return success to prevent email enumeration
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return NextResponse.json({ message: MSG.RESET_EMAIL_SENT });
    }

    // Invalidate existing tokens
    await prisma.passwordReset.updateMany({
      where: { email: user.email, used: false },
      data: { used: true },
    });

    // Create new token
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordReset.create({
      data: {
        email: user.email,
        token,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    const resetUrl = `${siteUrl}/dat-lai-mat-khau?token=${token}`;
    await sendPasswordResetEmail(user.email, resetUrl);

    return NextResponse.json({ message: MSG.RESET_EMAIL_SENT });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: MSG.SERVER_ERROR }, { status: 500 });
  }
}
