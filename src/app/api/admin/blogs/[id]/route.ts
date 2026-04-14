import { NextResponse } from "next/server";
import { readBlogById, updateBlog, deleteBlog } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminBlogSchema, sanitizeObject } from "@/lib/validations";
import { invalidateBlog } from "@/lib/cache";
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
    const blog = await readBlogById(Number(id));

    if (!blog) {
      return NextResponse.json({ error: MSG.BLOG_NOT_FOUND }, { status: 404 });
    }

    return NextResponse.json(blog);
  } catch (error) {
    console.error("Failed to read blog:", error);
    return NextResponse.json(
      { error: MSG.BLOG_READ_FAILED },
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
    const parsed = adminBlogSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    const before = await readBlogById(Number(id));

    const updatedBlog = await updateBlog(Number(id), data);

    if (!updatedBlog) {
      return NextResponse.json({ error: MSG.BLOG_NOT_FOUND }, { status: 404 });
    }

    invalidateBlog(updatedBlog.slug);

    await logAdminAction({
      action: "update",
      resource: "blog",
      resourceId: updatedBlog.id,
      before,
      after: updatedBlog,
      ip: getClientIp(request),
    });

    return NextResponse.json(updatedBlog);
  } catch (error) {
    console.error("Failed to update blog:", error);
    return NextResponse.json(
      { error: MSG.BLOG_UPDATE_FAILED },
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

    const existing = await readBlogById(Number(id));

    await deleteBlog(Number(id));

    invalidateBlog(existing?.slug);

    await logAdminAction({
      action: "delete",
      resource: "blog",
      resourceId: id,
      before: existing,
      ip: getClientIp(request),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete blog:", error);
    return NextResponse.json(
      { error: MSG.BLOG_DELETE_FAILED },
      { status: 500 }
    );
  }
}
