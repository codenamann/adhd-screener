import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAgeBracket, isRecordPrimaryForStudy } from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";

export async function GET() {
  try {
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

    const db = getAdminFirestore();
    const snap = await db
      .collection("screenings")
      .orderBy("createdAt", "desc")
      .get();

    const completed = snap.docs
      .map((doc) => doc.data())
      .filter((r) => r.status === "completed")
      .map((r) => ({
        ...r,
        isPrimaryForStudy: isRecordPrimaryForStudy(r),
      }));

    const primarySet = completed.filter((r) => r.isPrimaryForStudy);
    const repeatCount = completed.length - primarySet.length;

    const publicPrimaryCount = primarySet.filter(
      (r) => r.entryOrigin === "public"
    ).length;
    const adminOfflineCount = primarySet.filter(
      (r) => r.entryOrigin === "admin_offline"
    ).length;

    const partAPositiveCount = primarySet.filter(
      (r) => r.scores?.isPartAPositive === true
    ).length;

    const partAPrevalenceRate =
      primarySet.length > 0
        ? Math.round((partAPositiveCount / primarySet.length) * 1000) / 10
        : 0;

    // Age brackets with total + Part A >= 4 counts (primary sample)
    const ageBrackets = {
      "15-17": { total: 0, positive: 0 },
      "18-21": { total: 0, positive: 0 },
      "22-25": { total: 0, positive: 0 },
      Other: { total: 0, positive: 0 },
    };

    const stageCounts = {
      school: 0,
      ug: 0,
      pg: 0,
      working_other: 0,
    };

    const genderCounts = {
      female: 0,
      male: 0,
      non_binary: 0,
      prefer_not_to_say: 0,
    };

    for (const r of primarySet) {
      const bracket = getAgeBracket(r.demographics?.age);
      if (ageBrackets[bracket]) {
        ageBrackets[bracket].total += 1;
        if (r.scores?.isPartAPositive) {
          ageBrackets[bracket].positive += 1;
        }
      }

      const stage = r.demographics?.stage;
      if (stage && stage in stageCounts) {
        stageCounts[stage] += 1;
      }

      const gender = r.demographics?.gender;
      if (gender && gender in genderCounts) {
        genderCounts[gender] += 1;
      }
    }

    return NextResponse.json({
      ok: true,
      summary: {
        validSampleCount: primarySet.length,
        allCompletedCount: completed.length,
        repeatAttemptCount: Math.max(0, repeatCount),
        publicPrimaryCount,
        adminOfflineCount,
        partAPositiveCount,
        partAPrevalenceRate,
        ageBrackets,
        stageCounts,
        genderCounts,
      },
      responses: completed,
    });
  } catch (error) {
    console.error("Error in GET /api/admin/dataset:", error);
    return NextResponse.json(
      { error: "Failed to load research dataset." },
      { status: 500 }
    );
  }
}
