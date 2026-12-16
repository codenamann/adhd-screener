import { GENDER_OPTIONS, STAGE_OPTIONS } from "./asrsQuestions.js";

const VALID_GENDERS = new Set(GENDER_OPTIONS.map((g) => g.value));
const VALID_STAGES = new Set(STAGE_OPTIONS.map((s) => s.value));

/**
 * Strip ASCII control characters and collapse surrounding whitespace.
 * @param {string} str
 * @param {number} maxLen
 * @returns {string}
 */
export function sanitizeText(str, maxLen = 80) {
  return String(str)
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

/**
 * Sanitize and validate demographic profile fields.
 * All fields are optional during partial/in-progress saves; strict check
 * is available via `requireComplete`.
 *
 * @param {Record<string, unknown>} rawDemographics
 * @param {{ requireComplete?: boolean }} [opts]
 * @returns {{ ok: boolean, data: Record<string, unknown>, error?: string }}
 */
export function validateDemographics(rawDemographics, opts = {}) {
  const requireComplete = opts.requireComplete ?? false;
  const input =
    rawDemographics && typeof rawDemographics === "object"
      ? rawDemographics
      : {};

  const data = {};

  // Name or Nickname (optional)
  if (typeof input.name === "string") {
    const trimmed = sanitizeText(input.name, 80);
    data.name = trimmed || null;
  } else if (input.name === null) {
    data.name = null;
  }

  // Age (13-60 realistic range)
  if (input.age !== undefined && input.age !== null && input.age !== "") {
    const parsedAge = Number(input.age);
    if (!Number.isInteger(parsedAge) || parsedAge < 13 || parsedAge > 60) {
      return {
        ok: false,
        data: {},
        error: "Please enter a valid age between 13 and 60.",
      };
    }
    data.age = parsedAge;
  } else if (requireComplete) {
    return { ok: false, data: {}, error: "Age is required." };
  }

  // Gender
  if (typeof input.gender === "string" && input.gender.trim() !== "") {
    if (!VALID_GENDERS.has(input.gender)) {
      return { ok: false, data: {}, error: "Invalid gender selection." };
    }
    data.gender = input.gender;
  } else if (requireComplete) {
    return { ok: false, data: {}, error: "Gender selection is required." };
  }

  // Current Academic / Work Stage
  if (typeof input.stage === "string" && input.stage.trim() !== "") {
    if (!VALID_STAGES.has(input.stage)) {
      return { ok: false, data: {}, error: "Invalid academic/work stage." };
    }
    data.stage = input.stage;
  } else if (requireComplete) {
    return {
      ok: false,
      data: {},
      error: "Current academic or work stage is required.",
    };
  }

  return { ok: true, data };
}

/**
 * Validate attemptId format (UUID / alphanumeric slug, safe for Firestore doc IDs).
 * @param {unknown} attemptId
 * @returns {boolean}
 */
export function isValidAttemptId(attemptId) {
  return (
    typeof attemptId === "string" &&
    /^[a-zA-Z0-9_-]{8,80}$/.test(attemptId)
  );
}

/**
 * Escape a cell value for safe CSV export (including Excel/Sheets formula injection defense).
 * @param {unknown} value
 * @returns {string}
 */
export function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  let str = String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Verify same-origin / non-cross-site browser request for state-changing endpoints.
 * @param {Request} request
 * @returns {boolean}
 */
export function isSameOriginRequest(request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const expectedHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!expectedHost) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === expectedHost;
  } catch {
    return false;
  }
}
