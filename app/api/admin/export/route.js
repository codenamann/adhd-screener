import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getAgeBracket } from "@/lib/asrsScoring";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import { escapeCsvCell } from "@/lib/validation";

export async function GET() {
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

    const db = getAdminFirestore();
    const snap = await db
      .collection("screenings")
      .where("status", "==", "completed")
      .get();

    const records = snap.docs
      .map((doc) => doc.data())
      .sort((a, b) =>
        String(a.createdAt || "").localeCompare(String(b.createdAt || ""))
      );

    const itemHeaders = Array.from({ length: 18 }, (_, i) => `q${i + 1}`);
    const headers = [
      "attemptId",
      "entryOrigin",
      "offlineParticipantNumber",
      "batchLabel",
      "ipThreadId",
      "attemptNumber",
      "status",
      "createdAt",
      "completedAt",
      "name",
      "age",
      "ageBracket",
      "gender",
      "stage",
      "partAShadedCount",
      "isPartAPositive",
      "partBShadedCount",
      "totalShadedCount",
      "inattentionScore",
      "hyperactivityScore",
      "totalNumericScore",
      ...itemHeaders,
    ];

    const lines = [headers.join(",")];

    for (const r of records) {
      const demo = r.demographics || {};
      const scores = r.scores || {};
      const answers = r.answers || {};

      const row = [
        r.attemptId,
        r.entryOrigin,
        r.offlineParticipantNumber || "",
        r.batchLabel || "",
        r.ipThreadId || "",
        r.attemptNumber ?? "",
        r.status,
        r.createdAt || "",
        r.completedAt || "",
        demo.name || "",
        demo.age ?? "",
        getAgeBracket(demo.age),
        demo.gender || "",
        demo.stage || "",
        scores.partAShadedCount ?? "",
        scores.isPartAPositive ?? "",
        scores.partBShadedCount ?? "",
        scores.totalShadedCount ?? "",
        scores.inattentionScore ?? "",
        scores.hyperactivityScore ?? "",
        scores.totalNumericScore ?? "",
        ...Array.from({ length: 18 }, (_, i) => answers[String(i + 1)] ?? ""),
      ];

      lines.push(row.map(escapeCsvCell).join(","));
    }

    const csvContent = lines.join("\r\n");
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="asrs-v1-research-dataset-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error in GET /api/admin/export:", error);
    return NextResponse.json(
      { error: "Failed to export CSV dataset." },
      { status: 500 }
    );
  }
}

