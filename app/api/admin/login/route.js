import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthenticated,
  verifyAdminPassword,
} from "@/lib/adminAuth";
import { checkFirebaseEnv } from "@/lib/firebaseAdmin";
import {
  checkAdminLoginRateLimit,
  clearAdminLoginFailures,
  getAuthRateLimitKey,
  recordAdminLoginFailure,
} from "@/lib/ipSecurity";
import { isSameOriginRequest } from "@/lib/validation";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ authenticated: false });
  }
  const firebaseEnv = checkFirebaseEnv();
  return NextResponse.json({
    authenticated: true,
    firebaseConfigured: firebaseEnv.ok,
  });
}

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { error: "Forbidden cross-origin request." },
        { status: 403 }
      );
    }

    const rateKey = getAuthRateLimitKey(request);
    const limitCheck = checkAdminLoginRateLimit(rateKey);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many failed sign-in attempts. Please wait before trying again.",
          retryAfterSeconds: limitCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limitCheck.retryAfterSeconds) },
        }
      );
    }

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
      console.error("ADMIN_PASSWORD is not configured.");
      return NextResponse.json(
        { error: "Portal authentication is not configured." },
        { status: 503 }
      );
    }

    if (!result.ok) {
      recordAdminLoginFailure(rateKey);
      return NextResponse.json(
        { error: "Incorrect passcode. Please try again." },
        { status: 401 }
      );
    }

    clearAdminLoginFailures(rateKey);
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

export async function DELETE(request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden cross-origin request." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
