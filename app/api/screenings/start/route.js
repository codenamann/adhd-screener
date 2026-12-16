import crypto from "crypto";
import { NextResponse } from "next/server";
import { computeAsrsScores } from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import {
  checkAttemptCreationLimit,
  extractClientIp,
  hashIpAddress,
} from "@/lib/ipSecurity";

export async function POST(request) {
  try {
    const envCheck = checkFirebaseEnv();
    if (!envCheck.ok) {
      return NextResponse.json(
        {
          error:
            "Server database configuration is incomplete. Please contact the study administrator.",
          missingEnv: envCheck.missing,
        },
        { status: 503 }
      );
    }

    if (!process.env.IP_HASH_SALT?.trim()) {
      return NextResponse.json(
        {
          error:
            "Server security configuration is incomplete (IP_HASH_SALT missing).",
        },
        { status: 503 }
      );
    }

    const clientIp = extractClientIp(request);
    const ipThreadId = hashIpAddress(clientIp);
    const db = getAdminFirestore();

    const threadRef = db.collection("ip_threads").doc(ipThreadId);
    const attemptId = crypto.randomUUID();
    const screeningRef = db.collection("screenings").doc(attemptId);
    const nowIso = new Date().toISOString();

    const result = await db.runTransaction(async (tx) => {
      const threadSnap = await tx.get(threadRef);
      const existingThread = threadSnap.exists ? threadSnap.data() : null;

      const limitCheck = checkAttemptCreationLimit(
        existingThread?.recentAttemptTimestamps || []
      );
      if (!limitCheck.allowed) {
        return {
          rateLimited: true,
          retryAfterSeconds: limitCheck.retryAfterSeconds,
        };
      }

      const nextAttemptNumber = (existingThread?.attemptCount || 0) + 1;

      tx.set(
        threadRef,
        {
          ipHash: ipThreadId,
          attemptCount: nextAttemptNumber,
          firstSeenAt: existingThread?.firstSeenAt || nowIso,
          lastSeenAt: nowIso,
          recentAttemptTimestamps: limitCheck.prunedTimestamps,
        },
        { merge: true }
      );

      tx.set(screeningRef, {
        attemptId,
        entryOrigin: "public",
        ipThreadId,
        attemptNumber: nextAttemptNumber,
        offlineParticipantNumber: null,
        batchLabel: null,
        status: "in_progress",
        demographics: {
          name: null,
          age: null,
          gender: null,
          stage: null,
        },
        answers: {},
        scores: computeAsrsScores({}),
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: null,
      });

      return {
        rateLimited: false,
        attemptId,
        attemptNumber: nextAttemptNumber,
      };
    });

    if (result.rateLimited) {
      return NextResponse.json(
        {
          error:
            "Too many screening attempts started from this network recently. Please wait a while before starting a new check.",
          retryAfterSeconds: result.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(result.retryAfterSeconds),
          },
        }
      );
    }

    return NextResponse.json({
      ok: true,
      attemptId: result.attemptId,
      attemptNumber: result.attemptNumber,
    });
  } catch (error) {
    console.error("Error in POST /api/screenings/start:", error);
    return NextResponse.json(
      { error: "Unable to initialize screening session. Please try again." },
      { status: 500 }
    );
  }
}

