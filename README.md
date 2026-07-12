# Mixivivu Clone

Vietnamese travel booking site (hotels + cruises + blog) built on Next.js 16, NextAuth, Prisma, and PostgreSQL.

## Prerequisites

- Node.js 20+ (Next 16 drops Node 18)
- npm (or pnpm / bun — scripts are `npm` by convention but any works)
- PostgreSQL 14+ locally, or a managed instance (Prisma Postgres, Supabase, Neon, …)

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — at minimum fill DATABASE_URL and NEXTAUTH_SECRET.
# Generate NEXTAUTH_SECRET with: openssl rand -hex 32
# Before npm run seed, set ADMIN_EMAIL and ADMIN_PASSWORD in .env.

# 3. Run Prisma migrations and generate the client
npx prisma migrate dev
# The client lands in src/generated/ (custom output path, gitignored)

# 4. Seed the database with sample cruises / hotels / blog posts / admin user
npm run seed

# 5. Start the dev server
npm run dev
```

The app serves at <http://localhost:3000>. Admin lives at `/admin` and requires a user with `role = "admin"` (the seed creates one from ADMIN_EMAIL and ADMIN_PASSWORD; credentials are never hardcoded).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server with HMR |
| `npm run build` | Production build |
| `npm run start` | Serve a production build (requires `build` first) |
| `npm run lint` | ESLint over the repo |
| `npm run lint:fix` | ESLint with `--fix` |
| `npm run typecheck` | `tsc --noEmit` — no emit, types only |
| `npm run test` | Run vitest once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run seed` | Re-run `prisma/seed.ts` (idempotent upsert) |

## Environment variables

See [`.env.example`](./.env.example) for the full list with inline docs. Summary:

- **Required:** `DATABASE_URL`, `NEXTAUTH_SECRET`
- **Seed-only:** ADMIN_EMAIL, ADMIN_PASSWORD (required by npm run seed)
- **Recommended:** `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL`
- **Optional (has sane fallbacks):** `SMTP_*` (falls back to console-logging emails in dev), `APP_ALLOWED_ORIGINS`, `PAYMENT_WEBHOOK_SECRET`

## Project layout

```
src/
  app/                Next 16 App Router
    (public)/         Customer-facing routes
    (admin)/          /admin/* — role-gated by middleware
    api/              Route handlers (REST-ish JSON)
  auth/               NextAuth config
  components/         Shared + per-feature React components
  lib/
    data.ts           Prisma-backed read/write helpers
    cache.ts          unstable_cache wrappers + tag invalidation
    messages.ts       Centralized Vietnamese user-facing strings
    rate-limit.ts     Pluggable rate-limit store (in-memory default)
    validations.ts    Zod schemas for API input
    email.ts          Nodemailer templates + SMTP transport
    csrf.ts           Same-origin guard for mutating requests
  types/              Shared domain types + next-auth module augmentation
prisma/
  schema.prisma       Data model
  seed.ts             Seed script
```

## Testing

Unit tests live next to source as `*.test.ts` and run via `npm run test`. The test environment uses `jsdom` + `@testing-library/react`; server-side tests stub the Prisma client.

## Conventions

- **i18n:** All user-facing strings go through `MSG` in `src/lib/messages.ts` with full Vietnamese diacritics. Don't inline unaccented "Vietlish".
- **Caching:** Public detail pages use `getCachedXBySlug` from `src/lib/cache.ts`. Admin mutations call `invalidateX(slug)` to bust the tag.
- **Rate limiting:** All public mutation endpoints call `await rateLimit(key, opts)` before anything else. Swap the in-memory store for Redis in production via `setRateLimitStore(...)`.
- **Route protection:** `src/middleware.ts` guards `/admin`; API routes additionally call `await requireAdmin()` from `src/lib/api-auth.ts`.

## Deployment notes

- `next-auth` requires `NEXTAUTH_URL` and a stable `NEXTAUTH_SECRET` in production.
- Set all `SMTP_*` variables — the jsonTransport fallback only logs and never delivers.
- Generate a real `PAYMENT_WEBHOOK_SECRET`; without it, gateway callbacks cannot confirm payments.
- The default in-memory rate-limit store is per-process — replace with a Redis-backed `RateLimitStore` before horizontal scaling.
