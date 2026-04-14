import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { hashPassword, comparePassword, needsRehash } from "@/lib/auth";

/**
 * Helper: produce a legacy PBKDF2-format hash (`saltHex:keyHex`) so we can
 * verify the backward-compat branch of comparePassword / needsRehash.
 */
function legacyPbkdf2Hash(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.pbkdf2(password, salt, 100_000, 64, "sha512", (err, key) => {
      if (err) reject(err);
      else resolve(`${salt}:${key.toString("hex")}`);
    });
  });
}

describe("password hashing (scrypt)", () => {
  it("hashes a password and verifies it", async () => {
    const password = "securePass123";
    const hashed = await hashPassword(password);

    expect(hashed.startsWith("scrypt:")).toBe(true);
    expect(hashed.split(":")).toHaveLength(6);

    const isValid = await comparePassword(password, hashed);
    expect(isValid).toBe(true);
  });

  it("rejects incorrect password", async () => {
    const hashed = await hashPassword("correctPassword");
    const isValid = await comparePassword("wrongPassword", hashed);
    expect(isValid).toBe(false);
  });

  it("generates different hashes for same password (random salt)", async () => {
    const hash1 = await hashPassword("samePassword");
    const hash2 = await hashPassword("samePassword");
    expect(hash1).not.toBe(hash2);
  });

  it("rejects malformed scrypt hash", async () => {
    expect(await comparePassword("pw", "scrypt:not-enough-parts")).toBe(false);
    expect(await comparePassword("pw", "")).toBe(false);
  });
});

describe("password hashing (legacy PBKDF2 backward-compat)", () => {
  it("verifies a password against a legacy PBKDF2 hash", async () => {
    const password = "legacyPass";
    const legacy = await legacyPbkdf2Hash(password);

    const isValid = await comparePassword(password, legacy);
    expect(isValid).toBe(true);
  });

  it("rejects wrong password against a legacy PBKDF2 hash", async () => {
    const legacy = await legacyPbkdf2Hash("correctLegacy");
    expect(await comparePassword("wrong", legacy)).toBe(false);
  });

  it("flags legacy hashes for rehash, scrypt hashes not", async () => {
    const legacy = await legacyPbkdf2Hash("x");
    const modern = await hashPassword("x");
    expect(needsRehash(legacy)).toBe(true);
    expect(needsRehash(modern)).toBe(false);
  });
});
