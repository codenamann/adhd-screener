import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/adminAuth";
import { checkFirebaseEnv } from "@/lib/firebaseAdmin";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const firebaseEnv = checkFirebaseEnv();
  return NextResponse.json({
    authenticated,
    firebaseConfigured: firebaseEnv.ok,
    missingFirebaseEnv: firebaseEnv.missing,
    adminPasswordConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
  });
}

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const result = verifyAdminPassword(body?.password);
    if (!result.configured) {
      return NextResponse.json(
        {
          error:
            "ADMIN_PASSWORD is not configured in .env.local. Please set it and restart the server.",
        },
        { status: 503 }
      );
    }

    if (!result.ok) {
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      ...getAdminCookieOptions(),
      value: token,
    });
    return response;
  } catch (error) {
    console.error("Error in POST /api/admin/login:", error);
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}

