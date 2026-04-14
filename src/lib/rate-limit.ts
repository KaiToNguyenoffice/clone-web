/**
 * Rate limiter with pluggable storage.
 *
 * The default `MemoryStore` keeps counters in a Map inside the Node
 * process. That's fine for a single-instance deploy but breaks the moment
 * you scale horizontally — each replica has its own map, so an attacker
 * can bypass a 5/5min limit by spreading requests across N instances.
 *
 * When moving to multi-node (Vercel Serverless, Fly machines, Kubernetes
 * replicas), drop in a Redis-backed adapter:
 *
 *   // lib/rate-limit-redis.ts
 *   import { Redis } from "@upstash/redis";
 *   import { setRateLimitStore, type RateLimitStore } from "@/lib/rate-limit";
 *   const redis = Redis.fromEnv();
 *   export const redisStore: RateLimitStore = {
 *     async increment(key, windowMs) {
 *       const ttlSec = Math.ceil(windowMs / 1000);
 *       const [count] = await redis
 *         .multi()
 *         .incr(key)
 *         .expire(key, ttlSec, "NX")
 *         .exec<[number, unknown]>();
 *       const resetAt = Date.now() + windowMs;
 *       return { count, resetAt };
 *     },
 *   };
 *   // then at app boot: setRateLimitStore(redisStore)
 */

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export interface RateLimitOptions {
  /** time window in ms (default 60s) */
  windowMs?: number;
  /** max requests per window (default 10) */
  max?: number;
}

/**
 * Storage contract. An implementation must atomically increment the counter
 * for `key`, starting a new `windowMs` window if the previous one has
 * expired. It must return the post-increment count so the caller can compare
 * against `max`.
 */
export interface RateLimitStore {
  increment(
    key: string,
    windowMs: number
  ): Promise<{ count: number; resetAt: number }>;
}

class MemoryStore implements RateLimitStore {
  private map = new Map<string, { count: number; resetAt: number }>();

  async increment(key: string, windowMs: number) {
    const now = Date.now();
    const entry = this.map.get(key);
    if (!entry || now > entry.resetAt) {
      const next = { count: 1, resetAt: now + windowMs };
      this.map.set(key, next);
      return next;
    }
    entry.count += 1;
    return { count: entry.count, resetAt: entry.resetAt };
  }

  gc() {
    const now = Date.now();
    for (const [key, val] of this.map) {
      if (now > val.resetAt) this.map.delete(key);
    }
  }
}

const memoryStore = new MemoryStore();
let currentStore: RateLimitStore = memoryStore;

/**
 * Swap the backing store. Call this once at app boot (e.g. from an
 * instrumentation hook) to wire up Redis/Upstash in production.
 */
export function setRateLimitStore(store: RateLimitStore): void {
  currentStore = store;
}

// Best-effort GC for the default in-memory store. Harmless when a Redis
// adapter is installed — the memoryStore just sits idle. Guarded against
// hot-reload double-scheduling in dev.
type GlobalWithRlGc = typeof globalThis & { __rlGcScheduled?: boolean };
const g = globalThis as GlobalWithRlGc;
if (!g.__rlGcScheduled) {
  g.__rlGcScheduled = true;
  setInterval(() => memoryStore.gc(), 5 * 60 * 1000);
}

export async function rateLimit(
  key: string,
  opts: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const { windowMs = 60_000, max = 10 } = opts;
  const { count, resetAt } = await currentStore.increment(key, windowMs);
  return {
    allowed: count <= max,
    remaining: Math.max(0, max - count),
    resetAt,
  };
}

/**
 * Get client IP from request headers (works behind ngrok/proxy).
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
