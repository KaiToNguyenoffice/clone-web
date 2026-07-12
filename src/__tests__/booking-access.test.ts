import { describe, expect, it } from "vitest";
import { createBookingAccessToken, hashBookingAccessToken } from "@/lib/booking-access";

describe("booking access tokens", () => {
  it("creates high-entropy URL-safe tokens", () => {
    const token = createBookingAccessToken();

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("hashes deterministically without exposing the raw token", () => {
    const token = createBookingAccessToken();
    const hash = hashBookingAccessToken(token);

    expect(hash).toHaveLength(64);
    expect(hash).toBe(hashBookingAccessToken(token));
    expect(hash).not.toContain(token);
  });
});
