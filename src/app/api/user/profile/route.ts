import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth/authOptions";
import { prisma } from "@/lib/db";
import { hashPassword, comparePassword } from "@/lib/auth";
import { MSG } from "@/lib/messages";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: MSG.UNAUTHORIZED }, { status: 401 });
    }

    const userId = session.user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
    });

    if (!user) {
      return NextResponse.json({ error: MSG.ACCOUNT_NOT_FOUND }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ error: MSG.SERVER_ERROR }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: MSG.UNAUTHORIZED }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { name, phone, currentPassword, newPassword } = body;

    const updateData: Record<string, string> = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;

    // Password change
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: MSG.CURRENT_PW_REQUIRED },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return NextResponse.json({ error: MSG.ACCOUNT_NOT_FOUND }, { status: 404 });
      }

      const valid = await comparePassword(currentPassword, user.password);
      if (!valid) {
        return NextResponse.json(
          { error: MSG.CURRENT_PW_INVALID },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: MSG.PASSWORD_MIN_6 },
          { status: 400 }
        );
      }

      updateData.password = await hashPassword(newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: { id: true, name: true, email: true, phone: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: MSG.SERVER_ERROR }, { status: 500 });
  }
}
