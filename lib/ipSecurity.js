import crypto from "crypto";

function sanitizeIp(raw) {
  if (typeof raw !== "string") return null;
  let cleaned = raw.trim().slice(0, 64);
  if (!cleaned) return null;
  // Strip port from IPv4:port (e.g. "203.0.113.1:54321")
  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(cleaned)) {
    cleaned = cleaned.split(":")[0];
  }
  // Allow valid IPv4 or IPv6 characters only
  if (!/^[0-9a-fA-F:.]+$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Extract client IP address from trusted proxy / Next.js request headers.
 * Prioritizes edge-overwritten headers (x-vercel-forwarded-for, cf-connecting-ip, x-real-ip)
 * before generic x-forwarded-for to reduce header-spoofing exposure.
 *
 * @param {Request} request
 * @returns {string}
 */
export function extractClientIp(request) {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const ip = sanitizeIp(vercelForwarded.split(",")[0]);
    if (ip) return ip;
  }

  const cfConnectingIp = sanitizeIp(request.headers.get("cf-connecting-ip"));
  if (cfConnectingIp) return cfConnectingIp;

  const xRealIp = sanitizeIp(request.headers.get("x-real-ip"));
  if (xRealIp) return xRealIp;

  const xForwardedFor = request.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const firstIp = sanitizeIp(xForwardedFor.split(",")[0]);
    if (firstIp) return firstIp;
  }

  return "127.0.0.1";
}

/**
 * Compute a salted SHA-256 hash of the client IP for privacy-preserving
 * IP thread grouping and rate limiting.
 *
 * @param {string} ip
 * @returns {string}
 */
export function hashIpAddress(ip) {
  const salt = process.env.IP_HASH_SALT;
  if (!salt || !salt.trim()) {
    throw new Error(
      "Missing IP_HASH_SALT environment variable. Please configure .env.local."
    );
  }

  return crypto
    .createHash("sha256")
    .update(`${salt}:${ip}`)
    .digest("hex");
}

/**
 * Derive a rate-limit key for auth endpoints even if IP_HASH_SALT isn't configured.
 * @param {Request} request
 * @returns {string}
 */
export function getAuthRateLimitKey(request) {
  const ip = extractClientIp(request);
  const salt = process.env.IP_HASH_SALT?.trim() || process.env.ADMIN_PASSWORD?.trim() || "auth";
  return crypto.createHash("sha256").update(`auth:${salt}:${ip}`).digest("hex");
}

// In-memory sliding-window stores
const saveRateStore = new Map();
const loginFailureStore = new Map();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function pruneMap(store, now, maxAgeMs) {
  for (const [key, timestamps] of store.entries()) {
    const filtered = timestamps.filter((t) => now - t < maxAgeMs);
    if (filtered.length === 0) {
      store.delete(key);
    } else {
      store.set(key, filtered);
    }
  }
}

function cleanupStores(now) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  pruneMap(saveRateStore, now, 60 * 60 * 1000);
  pruneMap(loginFailureStore, now, 60 * 60 * 1000);
}

/**
 * Enforce sliding-window rate limit for save/submit requests (default 30/min per IP hash).
 *
 * @param {string} ipHash
 * @param {{ maxRequests?: number, windowMs?: number }} [opts]
 * @returns {{ allowed: boolean, remaining: number, retryAfterSeconds: number }}
 */
export function checkSaveRateLimit(ipHash, opts = {}) {
  const maxRequests = opts.maxRequests ?? 30;
  const windowMs = opts.windowMs ?? 60 * 1000;
  const now = Date.now();

  cleanupStores(now);

  const key = `save:${ipHash}`;
  const history = saveRateStore.get(key) || [];
  const windowStart = now - windowMs;
  const recent = history.filter((t) => t > windowStart);

  if (recent.length >= maxRequests) {
    const oldestInWindow = recent[0];
    const retryAfterMs = Math.max(1000, oldestInWindow + windowMs - now);
    saveRateStore.set(key, recent);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  saveRateStore.set(key, recent);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Check whether an IP has exceeded the failed admin login threshold
 * (default 5 failures per 15 minutes).
 *
 * @param {string} key
 * @param {{ maxFailures?: number, windowMs?: number }} [opts]
 * @returns {{ allowed: boolean, retryAfterSeconds: number }}
 */
export function checkAdminLoginRateLimit(key, opts = {}) {
  const maxFailures = opts.maxFailures ?? 5;
  const windowMs = opts.windowMs ?? 15 * 60 * 1000;
  const now = Date.now();

  cleanupStores(now);

  const history = loginFailureStore.get(key) || [];
  const recent = history.filter((t) => t > now - windowMs);
  loginFailureStore.set(key, recent);

  if (recent.length >= maxFailures) {
    const oldest = recent[0];
    const retryAfterMs = Math.max(1000, oldest + windowMs - now);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordAdminLoginFailure(key) {
  const now = Date.now();
  const windowStart = now - 15 * 60 * 1000;
  const recent = (loginFailureStore.get(key) || []).filter((t) => t > windowStart);
  recent.push(now);
  loginFailureStore.set(key, recent);
}

export function clearAdminLoginFailures(key) {
  loginFailureStore.delete(key);
}

/**
 * Enforce hourly limit on new attempt creation (default 10 new attempts/hour per IP).
 * Uses persisted timestamps from ip_threads/{ipThreadId} so limits hold across restarts.
 *
 * @param {number[]} recentAttemptTimestampsMs
 * @param {{ maxAttempts?: number, windowMs?: number }} [opts]
 * @returns {{ allowed: boolean, prunedTimestamps: number[], retryAfterSeconds: number }}
 */
export function checkAttemptCreationLimit(recentAttemptTimestampsMs = [], opts = {}) {
  const maxAttempts = opts.maxAttempts ?? 10;
  const windowMs = opts.windowMs ?? 60 * 60 * 1000;
  const now = Date.now();
  const windowStart = now - windowMs;

  const validRecent = Array.isArray(recentAttemptTimestampsMs)
    ? recentAttemptTimestampsMs.filter((t) => typeof t === "number" && t > windowStart)
    : [];

  if (validRecent.length >= maxAttempts) {
    const oldest = Math.min(...validRecent);
    const retryAfterMs = Math.max(1000, oldest + windowMs - now);
    return {
      allowed: false,
      prunedTimestamps: validRecent,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  return {
    allowed: true,
    prunedTimestamps: [...validRecent, now],
    retryAfterSeconds: 0,
  };
}
