import test from "node:test";
import assert from "node:assert/strict";

import {
  ASRS_OPTIONS,
  ASRS_QUESTIONS,
  HYPERACTIVITY_ITEMS,
  INATTENTION_ITEMS,
} from "../lib/asrsQuestions.js";
import {
  areAllQuestionsAnswered,
  computeAsrsScores,
  getAgeBracket,
  getFrequencyLabel,
  isRecordPrimaryForStudy,
  normalizeAnswers,
} from "../lib/asrsScoring.js";
import {
  checkAdminLoginRateLimit,
  checkAttemptCreationLimit,
  checkSaveRateLimit,
  clearAdminLoginFailures,
  extractClientIp,
  hashIpAddress,
  recordAdminLoginFailure,
} from "../lib/ipSecurity.js";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "../lib/adminSession.js";
import {
  escapeCsvCell,
  isSameOriginRequest,
  sanitizeText,
  validateDemographics,
} from "../lib/validation.js";

test("ASRS-v1.1 question bank has 18 items with exact official Part A/B thresholds", () => {
  assert.equal(ASRS_QUESTIONS.length, 18);
  assert.equal(INATTENTION_ITEMS.length, 9);
  assert.equal(HYPERACTIVITY_ITEMS.length, 9);

  // Verify Part A thresholds: items 1-3 => 2, items 4-6 => 3
  assert.equal(ASRS_QUESTIONS[0].threshold, 2);
  assert.equal(ASRS_QUESTIONS[1].threshold, 2);
  assert.equal(ASRS_QUESTIONS[2].threshold, 2);
  assert.equal(ASRS_QUESTIONS[3].threshold, 3);
  assert.equal(ASRS_QUESTIONS[4].threshold, 3);
  assert.equal(ASRS_QUESTIONS[5].threshold, 3);

  // Verify Part B thresholds with threshold 2: items 9, 12, 16, 18
  for (const id of [9, 12, 16, 18]) {
    const item = ASRS_QUESTIONS.find((q) => q.id === id);
    assert.equal(item.threshold, 2, `Item ${id} should have threshold 2`);
  }

  // Verify bilingual translations and student examples on all 18 items & 5 options
  assert.equal(ASRS_OPTIONS.length, 5);
  for (const opt of ASRS_OPTIONS) {
    assert.ok(opt.labelHi?.trim().length > 0);
  }
  for (const q of ASRS_QUESTIONS) {
    assert.ok(q.textHi?.trim().length > 0, `Item ${q.id} missing textHi`);
    assert.ok(q.exampleEn?.trim().length > 0, `Item ${q.id} missing exampleEn`);
    assert.ok(q.exampleHi?.trim().length > 0, `Item ${q.id} missing exampleHi`);
  }
});

test("computeAsrsScores accurately evaluates Part A cutoff (>= 4) and domain totals", () => {
  // Items 1-3 at 2 (shaded), item 4 at 3 (shaded) => 4 shaded in Part A (positive)
  // Items 5-6 at 2 (NOT shaded because threshold is 3)
  // Part B item 9 at 2 (shaded), rest at 1 (not shaded)
  const answers = {};
  for (let i = 1; i <= 18; i += 1) answers[String(i)] = 1;
  answers["1"] = 2;
  answers["2"] = 2;
  answers["3"] = 2;
  answers["4"] = 3;
  answers["5"] = 2;
  answers["6"] = 2;
  answers["9"] = 2;

  assert.equal(areAllQuestionsAnswered(answers), true);

  const scores = computeAsrsScores(answers);
  assert.equal(scores.partAShadedCount, 4);
  assert.equal(scores.isPartAPositive, true);
  assert.equal(scores.partBShadedCount, 1);
  assert.equal(scores.totalShadedCount, 5);

  // Inattention items: 1(2)+2(2)+3(2)+4(3)+7(1)+8(1)+9(2)+10(1)+11(1) = 15
  assert.equal(scores.inattentionScore, 15);
  // Hyperactivity items: 5(2)+6(2)+12(1)+13(1)+14(1)+15(1)+16(1)+17(1)+18(1) = 11
  assert.equal(scores.hyperactivityScore, 11);
  assert.equal(scores.totalNumericScore, 26);
});

test("computeAsrsScores marks < 4 Part A shaded items as negative", () => {
  const answers = {
    1: 2,
    2: 2,
    3: 2,
    4: 2, // below threshold 3
    5: 2, // below threshold 3
    6: 2, // below threshold 3
  };
  const scores = computeAsrsScores(answers);
  assert.equal(scores.partAShadedCount, 3);
  assert.equal(scores.isPartAPositive, false);
});

test("normalizeAnswers strips invalid values and preserves 0..4 integers", () => {
  const normalized = normalizeAnswers({
    1: 0,
    2: "4",
    3: 5,
    4: -1,
    5: "abc",
    99: 2,
  });
  assert.deepEqual(normalized, { 1: 0, 2: 4 });
});

test("getFrequencyLabel maps subscale totals to clear frequency buckets", () => {
  assert.equal(getFrequencyLabel(0, 36), "Rarely");
  assert.equal(getFrequencyLabel(10, 36), "Rarely");
  assert.equal(getFrequencyLabel(18, 36), "Sometimes");
  assert.equal(getFrequencyLabel(24, 36), "Often");
  assert.equal(getFrequencyLabel(32, 36), "Very Often");
});

test("isRecordPrimaryForStudy prioritizes attempt #1 and admin_offline records", () => {
  assert.equal(
    isRecordPrimaryForStudy({ entryOrigin: "public", attemptNumber: 1, isPrimaryForStudy: true }),
    true
  );
  assert.equal(
    isRecordPrimaryForStudy({ entryOrigin: "public", attemptNumber: 2, isPrimaryForStudy: false }),
    false
  );
  assert.equal(
    isRecordPrimaryForStudy({ entryOrigin: "public", attemptNumber: 3 }),
    false
  );
  assert.equal(
    isRecordPrimaryForStudy({ entryOrigin: "admin_offline" }),
    true
  );
});

test("getAgeBracket categorizes cohorts accurately", () => {
  assert.equal(getAgeBracket(15), "15-17");
  assert.equal(getAgeBracket(17), "15-17");
  assert.equal(getAgeBracket(18), "18-21");
  assert.equal(getAgeBracket(21), "18-21");
  assert.equal(getAgeBracket(22), "22-25");
  assert.equal(getAgeBracket(25), "22-25");
  assert.equal(getAgeBracket(30), "Other");
});

test("IP hashing and rate limiting enforce burst and hourly limits", () => {
  process.env.IP_HASH_SALT = "test-salt-value-123";
  const hashA = hashIpAddress("203.0.113.10");
  const hashB = hashIpAddress("203.0.113.11");
  assert.equal(hashA.length, 64);
  assert.notEqual(hashA, hashB);

  // Per-minute save limit
  const testKey = `unit-test-${Date.now()}`;
  for (let i = 0; i < 3; i += 1) {
    assert.equal(checkSaveRateLimit(testKey, { maxRequests: 3 }).allowed, true);
  }
  assert.equal(checkSaveRateLimit(testKey, { maxRequests: 3 }).allowed, false);

  // Hourly attempt creation limit
  const now = Date.now();
  const tenRecent = Array.from({ length: 10 }, (_, idx) => now - idx * 1000);
  const blocked = checkAttemptCreationLimit(tenRecent, { maxAttempts: 10 });
  assert.equal(blocked.allowed, false);

  const expired = [now - 2 * 60 * 60 * 1000];
  const allowed = checkAttemptCreationLimit(expired, { maxAttempts: 10 });
  assert.equal(allowed.allowed, true);
  assert.equal(allowed.prunedTimestamps.length, 1);
});

test("Admin password verification and signed session tokens work securely", () => {
  process.env.ADMIN_PASSWORD = "super-secret-research-password";
  process.env.IP_HASH_SALT = "test-salt-value-123";

  assert.equal(verifyAdminPassword("wrong").ok, false);
  assert.equal(verifyAdminPassword("super-secret-research-password").ok, true);

  const token = createAdminSessionToken();
  assert.equal(verifyAdminSessionToken(token), true);
  assert.equal(verifyAdminSessionToken(`${token}tampered`), false);
});

test("Validation and CSV escaping defend against invalid ages and formula injection", () => {
  assert.equal(validateDemographics({ age: 12 }).ok, false);
  assert.equal(validateDemographics({ age: 61 }).ok, false);
  assert.equal(
    validateDemographics(
      { age: 20, gender: "female", stage: "ug", name: "  Alex  " },
      { requireComplete: true }
    ).ok,
    true
  );

  assert.equal(escapeCsvCell("=CMD()"), "'=CMD()");
  assert.equal(escapeCsvCell("  +1+1"), "'  +1+1");
  assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');
  assert.equal(sanitizeText("  Hi\u0000There\n "), "HiThere");
});

test("Security guards enforce login brute-force lockouts, trusted IP extraction, and CSRF origin checks", () => {
  const loginKey = `login-test-${Date.now()}`;
  assert.equal(checkAdminLoginRateLimit(loginKey, { maxFailures: 3 }).allowed, true);
  recordAdminLoginFailure(loginKey);
  recordAdminLoginFailure(loginKey);
  recordAdminLoginFailure(loginKey);
  assert.equal(checkAdminLoginRateLimit(loginKey, { maxFailures: 3 }).allowed, false);
  clearAdminLoginFailures(loginKey);
  assert.equal(checkAdminLoginRateLimit(loginKey, { maxFailures: 3 }).allowed, true);

  // Trusted edge IP header takes precedence over spoofable x-forwarded-for
  const spoofedReq = new Request("https://adhd-screening.vercel.app/api/screenings/submit", {
    headers: {
      "x-forwarded-for": "1.2.3.4",
      "x-vercel-forwarded-for": "198.51.100.77",
      host: "adhd-screening.vercel.app",
      origin: "https://adhd-screening.vercel.app",
      "sec-fetch-site": "same-origin",
    },
  });
  assert.equal(extractClientIp(spoofedReq), "198.51.100.77");
  assert.equal(isSameOriginRequest(spoofedReq), true);

  const crossOriginReq = new Request("https://adhd-screening.vercel.app/api/admin/login", {
    headers: {
      host: "adhd-screening.vercel.app",
      origin: "https://evil.example",
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(isSameOriginRequest(crossOriginReq), false);
});
