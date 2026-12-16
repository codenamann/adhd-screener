import { NextResponse } from "next/server";
import {
  areAllQuestionsAnswered,
  computeAsrsScores,
  normalizeAnswers,
} from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import {
  checkSaveRateLimit,
  extractClientIp,
  hashIpAddress,
} from "@/lib/ipSecurity";
import { isValidAttemptId, validateDemographics } from "@/lib/validation";

export async function POST(request) {
  try {
    const envCheck = checkFirebaseEnv();
    if (!envCheck.ok) {
      return NextResponse.json(
        { error: "Server database configuration is incomplete." },
        { status: 503 }
      );
    }

    if (!process.env.IP_HASH_SALT?.trim()) {
      return NextResponse.json(
        { error: "Server security configuration is incomplete." },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(request);
    const ipThreadId = hashIpAddress(clientIp);

    const rateCheck = checkSaveRateLimit(ipThreadId);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "You are saving responses too quickly. Please pause a moment and try again.",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { attemptId, demographics, answers, markCompleted } = body || {};

    if (!isValidAttemptId(attemptId)) {
      return NextResponse.json(
        { error: "Invalid or missing attemptId." },
        { status: 400 }
      );
    }

    const demoCheck = validateDemographics(demographics, {
      requireComplete: false,
    });
    if (!demoCheck.ok) {
      return NextResponse.json({ error: demoCheck.error }, { status: 400 });
    }

    const incomingAnswers = normalizeAnswers(answers);
    const db = getAdminFirestore();
    const screeningRef = db.collection("screenings").doc(attemptId);
    const threadRef = db.collection("ip_threads").doc(ipThreadId);
    const nowIso = new Date().toISOString();

    const outcome = await db.runTransaction(async (tx) => {
      const snap = await tx.get(screeningRef);
      if (!snap.exists) {
        return { notFound: true };
      }

      const existing = snap.data();
      if (
        existing.entryOrigin !== "public" ||
        existing.ipThreadId !== ipThreadId
      ) {
        return { forbidden: true };
      }

      const mergedDemographics = {
        ...(existing.demographics || {}),
        ...demoCheck.data,
      };

      const mergedAnswers = {
        ...normalizeAnswers(existing.answers),
        ...incomingAnswers,
      };

      const scores = computeAsrsScores(mergedAnswers);
      const allAnswered = areAllQuestionsAnswered(mergedAnswers);
      const shouldComplete =
        (Boolean(markCompleted) && allAnswered) ||
        (existing.status === "completed" && allAnswered);

      const status = shouldComplete ? "completed" : "in_progress";
      const completedAt = shouldComplete
        ? existing.completedAt || nowIso
        : null;

      tx.set(
        screeningRef,
        {
          demographics: mergedDemographics,
          answers: mergedAnswers,
          scores,
          status,
          updatedAt: nowIso,
          completedAt,
        },
        { merge: true }
      );

      tx.set(
        threadRef,
        {
          lastSeenAt: nowIso,
        },
        { merge: true }
      );

      return {
        ok: true,
        status,
        scores,
        completedAt,
      };
    });

    if (outcome.notFound) {
      return NextResponse.json(
        { error: "Screening session not found." },
        { status: 404 }
      );
    }

    if (outcome.forbidden) {
      return NextResponse.json(
        { error: "Session does not match this client." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      attemptId,
      status: outcome.status,
      scores: outcome.scores,
      completedAt: outcome.completedAt,
    });
  } catch (error) {
    console.error("Error in POST /api/screenings/save:", error);
    return NextResponse.json(
      { error: "Failed to save screening progress." },
      { status: 500 }
    );
  }
}

