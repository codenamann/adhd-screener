import crypto from "crypto";

/**
 * Extract client IP address from standard proxy / Next.js request headers.
 * @param {Request} request
 * @returns {string}
 */
export function extractClientIp(request) {
  const xForwardedFor = request.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const firstIp = xForwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const xRealIp = request.headers.get("x-real-ip")?.trim();
  if (xRealIp) return xRealIp;

  const cfConnectingIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfConnectingIp) return cfConnectingIp;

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

// In-memory sliding-window store for per-minute save burst protection
const saveRateStore = new Map();

// Periodic cleanup to prevent unbounded memory growth
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupStore(now) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  const cutoff = now - 60 * 60 * 1000;
  for (const [key, timestamps] of saveRateStore.entries()) {
    const filtered = timestamps.filter((t) => t > cutoff);
    if (filtered.length === 0) {
      saveRateStore.delete(key);
    } else {
      saveRateStore.set(key, filtered);
    }
  }
}

/**
 * Enforce sliding-window rate limit for save requests (default 30/min per IP hash).
 *
 * @param {string} ipHash
 * @param {{ maxRequests?: number, windowMs?: number }} [opts]
 * @returns {{ allowed: boolean, remaining: number, retryAfterSeconds: number }}
 */
export function checkSaveRateLimit(ipHash, opts = {}) {
  const maxRequests = opts.maxRequests ?? 30;
  const windowMs = opts.windowMs ?? 60 * 1000;
  const now = Date.now();

  cleanupStore(now);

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

