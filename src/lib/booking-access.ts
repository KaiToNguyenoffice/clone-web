import crypto from "crypto";

export function createBookingAccessToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashBookingAccessToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
