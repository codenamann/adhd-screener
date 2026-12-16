import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  areAllQuestionsAnswered,
  computeAsrsScores,
  normalizeAnswers,
} from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import {
  checkAttemptCreationLimit,
  checkSaveRateLimit,
  extractClientIp,
  hashIpAddress,
} from "@/lib/ipSecurity";
import {
  isSameOriginRequest,
  isValidAttemptId,
  validateDemographics,
} from "@/lib/validation";

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { error: "Forbidden cross-origin request." },
        { status: 403 }
      );
    }

    const envCheck = checkFirebaseEnv();
    if (!envCheck.ok) {
      console.error("Missing Firebase Admin env vars:", envCheck.missing);
      return NextResponse.json(
        {
          error:
            "Service temporarily unavailable. Please contact the study administrator.",
        },
        { status: 503 }
      );
    }

    if (!process.env.IP_HASH_SALT?.trim()) {
      console.error("Missing IP_HASH_SALT environment variable.");
      return NextResponse.json(
        { error: "Service temporarily unavailable." },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(request);
    const ipThreadId = hashIpAddress(clientIp);

    const burstCheck = checkSaveRateLimit(ipThreadId, { maxRequests: 30 });
    if (!burstCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many requests from this network. Please pause briefly and try again.",
          retryAfterSeconds: burstCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(burstCheck.retryAfterSeconds) },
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

    const demoCheck = validateDemographics(body?.demographics, {
      requireComplete: true,
    });
    if (!demoCheck.ok) {
      return NextResponse.json({ error: demoCheck.error }, { status: 400 });
    }

    const answers = normalizeAnswers(body?.answers);
    if (!areAllQuestionsAnswered(answers)) {
      return NextResponse.json(
        {
          error:
            "Please complete all 18 ASRS-v1.1 questions before submitting.",
        },
        { status: 400 }
      );
    }

    const attemptId = isValidAttemptId(body?.attemptId)
      ? body.attemptId
      : crypto.randomUUID();
    const scores = computeAsrsScores(answers);

    const db = getAdminFirestore();
    const threadRef = db.collection("ip_threads").doc(ipThreadId);
    const screeningRef = db.collection("screenings").doc(attemptId);
    const nowIso = new Date().toISOString();

    const result = await db.runTransaction(async (tx) => {
      const [existingSnap, threadSnap] = await Promise.all([
        tx.get(screeningRef),
        tx.get(threadRef),
      ]);

      // Idempotent retry only when owned by the exact same public IP thread
      if (existingSnap.exists) {
        const existingData = existingSnap.data();
        if (
          existingData.entryOrigin !== "public" ||
          existingData.ipThreadId !== ipThreadId
        ) {
          return { conflict: true };
        }
        return {
          rateLimited: false,
          conflict: false,
          alreadySubmitted: true,
          attemptId,
          attemptNumber: existingData.attemptNumber,
          isPrimaryForStudy: existingData.isPrimaryForStudy,
          scores: existingData.scores || scores,
        };
      }

      const existingThread = threadSnap.exists ? threadSnap.data() : null;
      const hourlyCheck = checkAttemptCreationLimit(
        existingThread?.recentAttemptTimestamps || []
      );
      if (!hourlyCheck.allowed) {
        return {
          rateLimited: true,
          conflict: false,
          retryAfterSeconds: hourlyCheck.retryAfterSeconds,
        };
      }

      const nextAttemptNumber = (existingThread?.attemptCount || 0) + 1;
      const isPrimaryForStudy = nextAttemptNumber === 1;

      tx.set(
        threadRef,
        {
          ipHash: ipThreadId,
          attemptCount: nextAttemptNumber,
          firstSeenAt: existingThread?.firstSeenAt || nowIso,
          lastSeenAt: nowIso,
          recentAttemptTimestamps: hourlyCheck.prunedTimestamps,
        },
        { merge: true }
      );

      tx.set(screeningRef, {
        attemptId,
        entryOrigin: "public",
        ipThreadId,
        attemptNumber: nextAttemptNumber,
        isPrimaryForStudy,
        offlineParticipantNumber: null,
        batchLabel: null,
        status: "completed",
        demographics: demoCheck.data,
        answers,
        scores,
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: nowIso,
      });

      return {
        rateLimited: false,
        conflict: false,
        alreadySubmitted: false,
        attemptId,
        attemptNumber: nextAttemptNumber,
        isPrimaryForStudy,
        scores,
      };
    });

    if (result.conflict) {
      return NextResponse.json(
        { error: "Session conflict. Please start a fresh check." },
        { status: 409 }
      );
    }

    if (result.rateLimited) {
      return NextResponse.json(
        {
          error:
            "Too many completed checks from this network recently. Please wait a while before submitting another.",
          retryAfterSeconds: result.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(result.retryAfterSeconds) },
        }
      );
    }

    return NextResponse.json({
      ok: true,
      attemptId: result.attemptId,
      attemptNumber: result.attemptNumber,
      isPrimaryForStudy: result.isPrimaryForStudy,
      scores: result.scores,
    });
  } catch (error) {
    console.error("Error in POST /api/screenings/submit:", error);
    return NextResponse.json(
      { error: "Unable to submit screening responses. Please try again." },
      { status: 500 }
    );
  }
}
