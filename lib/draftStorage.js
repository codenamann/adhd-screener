import { normalizeAnswers } from "./asrsScoring";

export const DRAFT_STORAGE_KEY = "asrs_active_draft_v1";
const DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Generate a safe client-side UUID for idempotent screening submission.
 * @returns {string}
 */
export function createClientAttemptId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const rand = Math.random().toString(36).slice(2, 12);
  return `att_${Date.now().toString(36)}_${rand}`;
}

/**
 * Read and validate an in-progress draft from localStorage.
 * Returns null if missing, expired, or malformed.
 */
export function loadActiveDraft() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const updatedAt = Number(parsed.updatedAt);
    if (!Number.isFinite(updatedAt) || Date.now() - updatedAt > DRAFT_MAX_AGE_MS) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      return null;
    }

    const stepIndex = Number(parsed.stepIndex);
    if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex > 21) {
      return null;
    }

    const demo = parsed.demographics && typeof parsed.demographics === "object"
      ? parsed.demographics
      : {};

    return {
      attemptId:
        typeof parsed.attemptId === "string" && parsed.attemptId.length >= 8
          ? parsed.attemptId
          : createClientAttemptId(),
      stepIndex,
      demographics: {
        name: typeof demo.name === "string" ? demo.name : "",
        age:
          Number.isInteger(Number(demo.age)) &&
          Number(demo.age) >= 14 &&
          Number(demo.age) <= 45
            ? Number(demo.age)
            : 20,
        gender: typeof demo.gender === "string" ? demo.gender : "",
        stage: typeof demo.stage === "string" ? demo.stage : "",
      },
      answers: normalizeAnswers(parsed.answers),
      updatedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Persist current in-progress draft to localStorage.
 */
export function saveActiveDraft(draft) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...draft,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Remove any active draft from localStorage (called on completion or Start over).
 */
export function clearActiveDraft() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

