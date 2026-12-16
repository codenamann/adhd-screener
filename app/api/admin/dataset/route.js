import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAgeBracket, isRecordPrimaryForStudy } from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";

export async function GET(request) {
  try {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const envCheck = checkFirebaseEnv();
    if (!envCheck.ok) {
      return NextResponse.json(
        {
          error: `Missing Firebase Admin env vars: ${envCheck.missing.join(", ")}`,
        },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const includeRepeats = searchParams.get("includeRepeats") === "true";

    const db = getAdminFirestore();

    const [screeningsSnap, threadsSnap] = await Promise.all([
      db.collection("screenings").orderBy("createdAt", "desc").get(),
      db.collection("ip_threads").orderBy("lastSeenAt", "desc").get(),
    ]);

    const screenings = screeningsSnap.docs.map((doc) => doc.data());
    const threadMetaMap = new Map();
    for (const doc of threadsSnap.docs) {
      const data = doc.data();
      threadMetaMap.set(doc.id, {
        ipThreadId: doc.id,
        attemptCount: data.attemptCount || 0,
        firstSeenAt: data.firstSeenAt || null,
        lastSeenAt: data.lastSeenAt || null,
      });
    }

    const completed = screenings.filter((r) => r.status === "completed");
    const primaryCompleted = completed.filter(isRecordPrimaryForStudy);
    const analysisSet = includeRepeats ? completed : primaryCompleted;

    const publicCompleted = analysisSet.filter(
      (r) => r.entryOrigin === "public"
    );
    const adminOfflineCompleted = analysisSet.filter(
      (r) => r.entryOrigin === "admin_offline"
    );

    const partAPositiveCount = analysisSet.filter(
      (r) => r.scores?.isPartAPositive === true
    ).length;

    const partAPrevalenceRate =
      analysisSet.length > 0
        ? Math.round((partAPositiveCount / analysisSet.length) * 1000) / 10
        : 0;

    const ageBrackets = {
      "15-17": 0,
      "18-21": 0,
      "22-25": 0,
      Other: 0,
    };

    for (const r of analysisSet) {
      const bracket = getAgeBracket(r.demographics?.age);
      ageBrackets[bracket] = (ageBrackets[bracket] || 0) + 1;
    }

    // Group completed public entries by ipThreadId
    const threadsById = new Map();
    for (const item of screenings) {
      if (item.entryOrigin !== "public") continue;
      const tid = item.ipThreadId || "unknown";
      if (!threadsById.has(tid)) {
        const meta = threadMetaMap.get(tid);
        threadsById.set(tid, {
          ipThreadId: tid,
          attemptCount: meta?.attemptCount || 0,
          firstSeenAt: meta?.firstSeenAt || item.createdAt,
          lastSeenAt: meta?.lastSeenAt || item.updatedAt,
          attempts: [],
        });
      }
      threadsById.get(tid).attempts.push({
        ...item,
        isPrimaryForStudy: isRecordPrimaryForStudy(item),
      });
    }

    const publicThreads = Array.from(threadsById.values())
      .map((thread) => {
        const sortedAttempts = [...thread.attempts].sort(
          (a, b) => (a.attemptNumber || 0) - (b.attemptNumber || 0)
        );
        return {
          ...thread,
          attemptCount: Math.max(thread.attemptCount, sortedAttempts.length),
          completedCount: sortedAttempts.filter((a) => a.status === "completed")
            .length,
          attempts: sortedAttempts,
        };
      })
      .sort((a, b) =>
        String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || ""))
      );

    const offlineEntries = screenings
      .filter((r) => r.entryOrigin === "admin_offline")
      .sort((a, b) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );

    return NextResponse.json({
      ok: true,
      summary: {
        includeRepeats,
        totalCompleted: analysisSet.length,
        primaryCompletedCount: primaryCompleted.length,
        allCompletedCount: completed.length,
        repeatAttemptCount: Math.max(
          0,
          completed.length - primaryCompleted.length
        ),
        publicCompletedCount: publicCompleted.length,
        adminOfflineCount: adminOfflineCompleted.length,
        uniqueIpThreadCount: publicThreads.length,
        partAPositiveCount,
        partAPrevalenceRate,
        ageBrackets,
      },
      publicThreads,
      offlineEntries,
    });
  } catch (error) {
    console.error("Error in GET /api/admin/dataset:", error);
    return NextResponse.json(
      { error: "Failed to load research dataset." },
      { status: 500 }
    );
  }
}
