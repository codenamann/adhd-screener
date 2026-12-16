import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "asrs_research_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminSecret() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !password.trim()) {
    return null;
  }
  return password;
}

/**
 * Constant-time string comparison.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verify a submitted admin password against ADMIN_PASSWORD.
 * @param {string} submittedPassword
 * @returns {{ ok: boolean, configured: boolean }}
 */
export function verifyAdminPassword(submittedPassword) {
  const secret = getAdminSecret();
  if (!secret) {
    return { ok: false, configured: false };
  }
  if (typeof submittedPassword !== "string" || !submittedPassword) {
    return { ok: false, configured: true };
  }
  return { ok: safeEqual(submittedPassword, secret), configured: true };
}

function getSigningKey(secret) {
  const salt = process.env.IP_HASH_SALT?.trim() || "asrs-admin-session-v1";
  return crypto
    .createHmac("sha256", `${salt}:asrs-admin-session-v1`)
    .update(secret)
    .digest();
}

/**
 * Create a signed session token containing issuedAt and expiresAt.
 * @returns {string}
 */
export function createAdminSessionToken() {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error("ADMIN_PASSWORD is not configured.");
  }

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    role: "research_admin",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(12).toString("hex"),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningKey(secret))
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

/**
 * Verify a signed admin session cookie token.
 * @param {string | undefined | null} token
 * @returns {boolean}
 */
export function verifyAdminSessionToken(token) {
  const secret = getAdminSecret();
  if (!secret || typeof token !== "string" || !token.includes(".")) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encodedPayload, providedSig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", getSigningKey(secret))
    .update(encodedPayload)
    .digest("base64url");

  if (!safeEqual(providedSig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
    const now = Math.floor(Date.now() / 1000);
    return (
      parsed &&
      parsed.role === "research_admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > now
    );
  } catch {
    return false;
  }
}

/**
 * Cookie options for setting the HTTP-only admin session cookie.
 */
export function getAdminCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

