import { getServerSession } from "next-auth";
import { authOptions } from "@/auth/authOptions";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/client";

export type AdminAction = "create" | "update" | "delete";
export type AdminResource =
  | "hotel"
  | "cruise"
  | "blog"
  | "booking"
  | "contact";

interface LogOptions {
  action: AdminAction;
  resource: AdminResource;
  /** The affected row's primary key. Stringified for uniform storage. */
  resourceId: string | number;
  /** State before the mutation (for update/delete). Serialized to JSONB. */
  before?: unknown;
  /** State after the mutation (for create/update). Serialized to JSONB. */
  after?: unknown;
  /** Client IP (from `getClientIp(request)`) — optional. */
  ip?: string;
}

/**
 * Record an admin mutation for the audit log.
 *
 * Fire-and-forget: we await the write so callers can `await logAdminAction(...)`
 * before returning a response, but write failures are swallowed and logged
 * rather than propagated. A corrupt audit log shouldn't fail the user's
 * request — the alternative (silent data loss from a rolled-back main
 * mutation) is worse.
 *
 * The acting admin identity is pulled from the NextAuth session; the
 * caller does not pass it explicitly, which keeps call sites noise-free
 * and ensures we never log a spoofed identity.
 */
export async function logAdminAction(opts: LogOptions): Promise<void> {
  try {
    const session = await getServerSession(authOptions);
    // Middleware already guarantees admin auth on /api/admin/*, so a missing
    // session here means the helper is being called outside the admin path
    // (bug) — log and bail rather than writing an attributable-to-nobody row.
    if (!session?.user?.id) {
      console.warn("logAdminAction called without an admin session");
      return;
    }

    await prisma.adminLog.create({
      data: {
        adminId: session.user.id,
        adminEmail: session.user.email ?? "",
        action: opts.action,
        resource: opts.resource,
        resourceId: String(opts.resourceId),
        before: toJsonValue(opts.before),
        after: toJsonValue(opts.after),
        ip: opts.ip ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

/**
 * Narrow `unknown` to Prisma's accepted JSON input shape. `undefined` and
 * `null` collapse to `Prisma.JsonNull` (stored as SQL null) — our schema
 * uses nullable JSONB, and Prisma rejects bare `null` on nullable Json
 * columns, so we use the sentinel.
 */
function toJsonValue(
  value: unknown
): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  if (value === undefined || value === null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}
