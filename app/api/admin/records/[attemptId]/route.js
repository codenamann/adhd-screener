import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { checkFirebaseEnv, getAdminFirestore } from "@/lib/firebaseAdmin";
import { isSameOriginRequest, isValidAttemptId } from "@/lib/validation";

export async function PATCH(request, context) {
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

    const { attemptId } = await context.params;
    if (!isValidAttemptId(attemptId)) {
      return NextResponse.json(
        { error: "Invalid attemptId." },
        { status: 400 }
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

    if (typeof body?.isPrimaryForStudy !== "boolean") {
      return NextResponse.json(
        { error: "isPrimaryForStudy boolean is required." },
        { status: 400 }
      );
    }

    const db = getAdminFirestore();
    const docRef = db.collection("screenings").doc(attemptId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json(
        { error: "Screening record not found." },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();
    await docRef.set(
      {
        isPrimaryForStudy: body.isPrimaryForStudy,
        updatedAt: nowIso,
      },
      { merge: true }
    );

    return NextResponse.json({
      ok: true,
      attemptId,
      isPrimaryForStudy: body.isPrimaryForStudy,
    });
  } catch (error) {
    console.error("Error in PATCH /api/admin/records/[attemptId]:", error);
    return NextResponse.json(
      { error: "Failed to update record status." },
      { status: 500 }
    );
  }
}

