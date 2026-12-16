import {
  ASRS_QUESTIONS,
  HYPERACTIVITY_ITEMS,
  INATTENTION_ITEMS,
} from "./asrsQuestions.js";

/**
 * Normalize an answers map/object so keys are strings "1".."18" and
 * valid values are integers 0..4.
 *
 * @param {Record<string, unknown>} rawAnswers
 * @returns {Record<string, number>}
 */
export function normalizeAnswers(rawAnswers) {
  const clean = {};
  if (!rawAnswers || typeof rawAnswers !== "object") {
    return clean;
  }

  for (let i = 1; i <= 18; i += 1) {
    const key = String(i);
    const val = rawAnswers[key] ?? rawAnswers[i];
    if (val === undefined || val === null || val === "") continue;
    const num = Number(val);
    if (Number.isInteger(num) && num >= 0 && num <= 4) {
      clean[key] = num;
    }
  }
  return clean;
}

/**
 * Check whether all 18 ASRS-v1.1 items have valid answers (0..4).
 *
 * @param {Record<string, number>} answers
 * @returns {boolean}
 */
export function areAllQuestionsAnswered(answers) {
  if (!answers || typeof answers !== "object") return false;
  for (let i = 1; i <= 18; i += 1) {
    const val = answers[String(i)];
    if (!Number.isInteger(val) || val < 0 || val > 4) {
      return false;
    }
  }
  return true;
}

/**
 * Compute deterministic WHO ASRS-v1.1 screening metrics.
 * No AI or probabilistic heuristics are used.
 *
 * @param {Record<string, number>} rawAnswers
 * @returns {{
 *   partAShadedCount: number,
 *   isPartAPositive: boolean,
 *   partBShadedCount: number,
 *   totalShadedCount: number,
 *   inattentionScore: number,
 *   inattentionMax: number,
 *   inattentionPercent: number,
 *   hyperactivityScore: number,
 *   hyperactivityMax: number,
 *   hyperactivityPercent: number,
 *   totalNumericScore: number,
 *   totalNumericMax: number,
 *   answeredCount: number,
 *   shadedItems: Record<string, boolean>,
 * }}
 */
export function computeAsrsScores(rawAnswers) {
  const answers = normalizeAnswers(rawAnswers);
  let partAShadedCount = 0;
  let partBShadedCount = 0;
  let inattentionScore = 0;
  let hyperactivityScore = 0;
  let totalNumericScore = 0;
  let answeredCount = 0;
  const shadedItems = {};

  const inattentionSet = new Set(INATTENTION_ITEMS);
  const hyperactivitySet = new Set(HYPERACTIVITY_ITEMS);

  for (const q of ASRS_QUESTIONS) {
    const key = String(q.id);
    const value = answers[key];
    const hasValue = Number.isInteger(value) && value >= 0 && value <= 4;

    if (hasValue) {
      answeredCount += 1;
      totalNumericScore += value;

      if (inattentionSet.has(q.id)) {
        inattentionScore += value;
      } else if (hyperactivitySet.has(q.id)) {
        hyperactivityScore += value;
      }

      const isShaded = value >= q.threshold;
      shadedItems[key] = isShaded;
      if (isShaded) {
        if (q.part === "A") {
          partAShadedCount += 1;
        } else {
          partBShadedCount += 1;
        }
      }
    } else {
      shadedItems[key] = false;
    }
  }

  const inattentionMax = 36;
  const hyperactivityMax = 36;
  const totalNumericMax = 72;

  return {
    partAShadedCount,
    isPartAPositive: partAShadedCount >= 4,
    partBShadedCount,
    totalShadedCount: partAShadedCount + partBShadedCount,
    inattentionScore,
    inattentionMax,
    inattentionPercent: Math.round((inattentionScore / inattentionMax) * 100),
    hyperactivityScore,
    hyperactivityMax,
    hyperactivityPercent: Math.round(
      (hyperactivityScore / hyperactivityMax) * 100
    ),
    totalNumericScore,
    totalNumericMax,
    answeredCount,
    shadedItems,
  };
}

/**
 * Map a subscale score (0..max) into a clear plain-language frequency label.
 *
 * @param {number} score
 * @param {number} max
 * @returns {"Rarely" | "Sometimes" | "Often" | "Very Often"}
 */
export function getFrequencyLabel(score, max = 36) {
  if (!Number.isFinite(score) || !Number.isFinite(max) || max <= 0) {
    return "Rarely";
  }
  const ratio = score / max;
  if (ratio < 0.35) return "Rarely";
  if (ratio < 0.6) return "Sometimes";
  if (ratio < 0.8) return "Often";
  return "Very Often";
}

/**
 * Determine whether a screening record counts as the primary unbiased
 * response for research analysis (first public attempt or admin offline).
 *
 * @param {Record<string, any>} record
 * @returns {boolean}
 */
export function isRecordPrimaryForStudy(record) {
  if (typeof record?.isPrimaryForStudy === "boolean") {
    return record.isPrimaryForStudy;
  }
  if (record?.entryOrigin === "admin_offline") {
    return true;
  }
  if (record?.entryOrigin === "public") {
    return (record?.attemptNumber ?? 1) === 1;
  }
  return true;
}

/**
 * Map numeric age into research cohort age brackets.
 *
 * @param {number | null | undefined} age
 * @returns {"15-17" | "18-21" | "22-25" | "Other"}
 */
export function getAgeBracket(age) {
  const num = Number(age);
  if (!Number.isFinite(num)) return "Other";
  if (num >= 15 && num <= 17) return "15-17";
  if (num >= 18 && num <= 21) return "18-21";
  if (num >= 22 && num <= 25) return "22-25";
  return "Other";
}

