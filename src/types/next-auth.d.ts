/**
 * Module augmentation for next-auth.
 *
 * The built-in `Session`, `User`, and `JWT` types don't know about our
 * custom `id` / `role` fields, which forced callers to reach for
 * `(session.user as any).role` all over the codebase. This file plugs the
 * extra fields into the upstream types so the casts can go away and
 * TypeScript catches real mistakes (e.g. misspelled roles).
 *
 * Must be a `.d.ts` under a path included by tsconfig — `src/types/` is
 * already picked up via the default `"include": ["src"]`.
 */

import type { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
  }
}
