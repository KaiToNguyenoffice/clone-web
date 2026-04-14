import crypto from "crypto";

/**
 * Password hashing using scrypt (RFC 7914) — memory-hard KDF in Node core.
 *
 * Storage format: `scrypt:N:r:p:salt:hash`
 *
 * Legacy support: hashes written before the migration use PBKDF2 and the
 * format `salt:hash` (no algorithm prefix). `comparePassword` detects that
 * shape and verifies against PBKDF2; callers that want to upgrade the
 * stored hash should re-hash on successful login and persist the result.
 */

// scrypt work factors — tuned for ~100ms on a modern server.
const SCRYPT_N = 1 << 14; // 16384
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SCRYPT_MAXMEM = 64 * 1024 * 1024; // 64 MB — well above 128 * N * r * p

const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEYLEN = 64;
const PBKDF2_DIGEST = "sha512";

/**
 * Hash a password with scrypt. Output: `scrypt:N:r:p:saltHex:hashHex`.
 */
export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16);
    crypto.scrypt(
      password,
      salt,
      SCRYPT_KEYLEN,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: SCRYPT_MAXMEM },
      (err, derivedKey) => {
        if (err) return reject(err);
        resolve(
          `scrypt:${SCRYPT_N}:${SCRYPT_R}:${SCRYPT_P}:${salt.toString("hex")}:${derivedKey.toString("hex")}`
        );
      }
    );
  });
}

/**
 * Verify a password against a stored hash. Supports both scrypt (new) and
 * PBKDF2 (legacy) formats. Always uses `timingSafeEqual` to avoid leaking
 * match position via timing.
 */
export async function comparePassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!storedHash) return false;

  if (storedHash.startsWith("scrypt:")) {
    return verifyScrypt(password, storedHash);
  }

  // Legacy PBKDF2 hash — `salt:hash` (hex:hex)
  return verifyPbkdf2(password, storedHash);
}

/**
 * True when a stored hash is in the legacy PBKDF2 format. Use this on
 * successful login to decide whether to re-hash with the current algorithm.
 */
export function needsRehash(storedHash: string): boolean {
  return !storedHash.startsWith("scrypt:");
}

function verifyScrypt(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const parts = storedHash.split(":");
    // scrypt:N:r:p:salt:hash -> 6 parts
    if (parts.length !== 6) return resolve(false);
    const [, nStr, rStr, pStr, saltHex, keyHex] = parts;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);
    if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) {
      return resolve(false);
    }
    let salt: Buffer;
    let key: Buffer;
    try {
      salt = Buffer.from(saltHex, "hex");
      key = Buffer.from(keyHex, "hex");
    } catch {
      return resolve(false);
    }
    if (salt.length === 0 || key.length === 0) return resolve(false);

    crypto.scrypt(
      password,
      salt,
      key.length,
      { N, r, p, maxmem: SCRYPT_MAXMEM },
      (err, derivedKey) => {
        if (err) return reject(err);
        if (derivedKey.length !== key.length) return resolve(false);
        resolve(crypto.timingSafeEqual(derivedKey, key));
      }
    );
  });
}

function verifyPbkdf2(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [saltHex, keyHex] = storedHash.split(":");
    if (!saltHex || !keyHex) return resolve(false);
    let key: Buffer;
    try {
      key = Buffer.from(keyHex, "hex");
    } catch {
      return resolve(false);
    }
    crypto.pbkdf2(
      password,
      saltHex,
      PBKDF2_ITERATIONS,
      PBKDF2_KEYLEN,
      PBKDF2_DIGEST,
      (err, derivedKey) => {
        if (err) return reject(err);
        if (derivedKey.length !== key.length) return resolve(false);
        resolve(crypto.timingSafeEqual(derivedKey, key));
      }
    );
  });
}
