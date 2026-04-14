import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Defence-in-depth: every individual `/api/admin/*` handler also calls
 * `requireAdmin()`. The middleware here short-circuits unauthenticated
 * traffic before it reaches the handler, which saves a DB hit and makes
 * the protection resilient if a new admin route forgets the in-handler check.
 */
export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  // Protect /admin pages — browser flow, redirect to /login
  if (pathname.startsWith("/admin")) {
    if (!token || token.role !== "admin") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect /api/admin/* — JSON API, return 401/403 rather than redirect
  if (pathname.startsWith("/api/admin")) {
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (token.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
