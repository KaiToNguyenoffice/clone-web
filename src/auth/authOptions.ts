import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { hashPassword, comparePassword, needsRehash } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { MSG } from "@/lib/messages";

// next-auth's `authorize` hands us an `IncomingHttpHeaders`-ish object, not
// a Fetch `Headers`, so we extract the client IP inline here rather than
// reusing getClientIp() (which expects a standard Request).
function extractIpFromAuthorizeReq(
  req?: { headers?: Record<string, string | string[] | undefined> }
): string {
  const fwd = req?.headers?.["x-forwarded-for"];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  if (typeof first === "string" && first.length > 0) {
    return first.split(",")[0].trim();
  }
  return "unknown";
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Rate limit login attempts. Layered: per-email (prevents brute-force
        // of a single account) AND per-IP (prevents wide credential-stuffing
        // from one host). Both must pass.
        const emailKey = `login:email:${credentials.email.toLowerCase()}`;
        const emailRl = await rateLimit(emailKey, { windowMs: 5 * 60_000, max: 5 });
        if (!emailRl.allowed) {
          throw new Error(MSG.LOGIN_TOO_MANY_EMAIL);
        }

        const ip = extractIpFromAuthorizeReq(req);
        if (ip !== "unknown") {
          const ipKey = `login:ip:${ip}`;
          const ipRl = await rateLimit(ipKey, { windowMs: 5 * 60_000, max: 20 });
          if (!ipRl.allowed) {
            throw new Error(MSG.LOGIN_TOO_MANY_IP);
          }
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await comparePassword(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        // Transparent upgrade: if the stored hash is in a legacy format
        // (PBKDF2) we just verified it's the right password — re-hash with
        // the current algorithm (scrypt) and persist. Failure here is not
        // fatal; login still succeeds.
        if (needsRehash(user.password)) {
          try {
            const newHash = await hashPassword(credentials.password);
            await prisma.user.update({
              where: { id: user.id },
              data: { password: newHash },
            });
          } catch (err) {
            console.error("Password rehash failed:", err);
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role || "user",
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
};
