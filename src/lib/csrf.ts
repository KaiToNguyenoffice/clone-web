import { NextResponse } from "next/server";

/**
 * Same-origin CSRF check for state-changing public endpoints.
 *
 * The app uses SameSite=Lax session cookies (NextAuth default), which already
 * blocks most cross-site top-level navigations from sending credentials.
 * This adds belt-and-suspenders by rejecting any POST/PUT/DELETE/PATCH
 * whose `Origin` or `Referer` header does not match the server's host.
 *
 * - CORS preflight (OPTIONS) is not covered here; we rely on Next not
 *   enabling Access-Control-Allow-Origin for these routes.
 * - Server-to-server calls won't have Origin. We require at least one of
 *   Origin/Referer to be present AND match, so unauthenticated curl
 *   without headers is rejected.
 * - Allowed origins can be extended via APP_ALLOWED_ORIGINS (comma-separated
 *   absolute URLs). Useful for staging / ngrok tunnels.
 */
function parseAllowedOrigins(): Set<string> {
  const extra = (process.env.APP_ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set(extra);
}

function hostFromUrl(urlStr: string): string | null {
  try {
    return new URL(urlStr).host;
  } catch {
    return null;
  }
}

/**
 * Verify same-origin for a state-changing request. Returns a NextResponse
 * (403) when blocked, or null when the request may proceed.
 */
export function requireSameOrigin(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  // Safe methods don't require the check
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  // We need at least one source of truth about where the request came from.
  if (!origin && !referer) {
    return NextResponse.json(
      { error: "Yeu cau bi chan: thieu Origin/Referer." },
      { status: 403 }
    );
  }

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host);
  for (const extraOrigin of parseAllowedOrigins()) {
    const h = hostFromUrl(extraOrigin);
    if (h) allowedHosts.add(h);
  }

  if (origin) {
    const originHost = hostFromUrl(origin);
    if (!originHost || !allowedHosts.has(originHost)) {
      return NextResponse.json(
        { error: "Yeu cau bi chan: nguon goc khong hop le." },
        { status: 403 }
      );
    }
  } else if (referer) {
    // Fall back to Referer only when Origin is absent (older browsers).
    const refererHost = hostFromUrl(referer);
    if (!refererHost || !allowedHosts.has(refererHost)) {
      return NextResponse.json(
        { error: "Yeu cau bi chan: nguon goc khong hop le." },
        { status: 403 }
      );
    }
  }

  return null;
}
