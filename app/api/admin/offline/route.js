import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import {
  areAllQuestionsAnswered,
  computeAsrsScores,
  normalizeAnswers,
} from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import {
  isSameOriginRequest,
  sanitizeText,
  validateDemographics,
} from "@/lib/validation";

function formatOfflineCode(num) {
  return `OFF-${String(num).padStart(3, "0")}`;
}

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { error: "Forbidden cross-origin request." },
        { status: 403 }
      );
    }

    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const envCheck = checkFirebaseEnv();
    if (!envCheck.ok) {
      console.error("Missing Firebase Admin env vars:", envCheck.missing);
      return NextResponse.json(
        { error: "Server database configuration is incomplete." },
        { status: 503 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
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
        { error: "Please provide responses (0–4) for all 18 ASRS-v1.1 items." },
        { status: 400 }
      );
    }

    const batchLabel =
      typeof body?.batchLabel === "string"
        ? sanitizeText(body.batchLabel, 80) || null
        : null;

    const scores = computeAsrsScores(answers);
    const db = getAdminFirestore();
    const counterRef = db.collection("counters").doc("offline_participants");
    const attemptId = crypto.randomUUID();
    const screeningRef = db.collection("screenings").doc(attemptId);
    const nowIso = new Date().toISOString();

    const record = await db.runTransaction(async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const currentLast = counterSnap.exists
        ? Number(counterSnap.data()?.lastNumber || 0)
        : 0;
      const nextNumber = currentLast + 1;
      const offlineParticipantNumber = formatOfflineCode(nextNumber);

      tx.set(
        counterRef,
        {
          lastNumber: nextNumber,
          updatedAt: nowIso,
        },
        { merge: true }
      );

      const docData = {
        attemptId,
        entryOrigin: "admin_offline",
        ipThreadId: null,
        attemptNumber: null,
        isPrimaryForStudy: true,
        offlineParticipantNumber,
        batchLabel,
        status: "completed",
        demographics: demoCheck.data,
        answers,
        scores,
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: nowIso,
      };

      tx.set(screeningRef, docData);
      return docData;
    });

    return NextResponse.json({ ok: true, record });
  } catch (error) {
    console.error("Error in POST /api/admin/offline:", error);
    return NextResponse.json(
      { error: "Failed to save offline participant entry." },
      { status: 500 }
    );
  }
}

