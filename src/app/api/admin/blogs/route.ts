import { NextResponse } from "next/server";
import { readBlogs, writeBlog, slugify } from "@/lib/data";
import { requireAdmin } from "@/lib/api-auth";
import { adminBlogSchema, sanitizeObject } from "@/lib/validations";
import { invalidateBlog } from "@/lib/cache";
import { MSG } from "@/lib/messages";
import { logAdminAction } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const blogs = await readBlogs();
    return NextResponse.json(blogs);
  } catch (error) {
    console.error("Failed to read blogs:", error);
    return NextResponse.json(
      { error: MSG.BLOG_READ_FAILED },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const body = await request.json();
    const parsed = adminBlogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || MSG.INVALID_DATA },
        { status: 400 }
      );
    }
    const data = sanitizeObject(parsed.data as Record<string, unknown>) as typeof parsed.data;

    const newBlog = await writeBlog({
      ...data,
      slug: data.slug || slugify(data.title),
    });

    invalidateBlog(newBlog.slug);

    await logAdminAction({
      action: "create",
      resource: "blog",
      resourceId: newBlog.id,
      after: newBlog,
      ip: getClientIp(request),
    });

    return NextResponse.json(newBlog, { status: 201 });
  } catch (error) {
    console.error("Failed to create blog:", error);
    return NextResponse.json(
      { error: MSG.BLOG_CREATE_FAILED },
      { status: 500 }
    );
  }
}
