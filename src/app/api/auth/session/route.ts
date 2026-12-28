import { NextResponse, type NextRequest } from "next/server";
import { isPortfolioAdminEmail } from "@/lib/admin-access";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import { FIREBASE_ID_TOKEN_COOKIE, FIREBASE_SESSION_COOKIE, FIREBASE_SESSION_EXPIRES_IN } from "@/lib/firebase/cookies";

export const runtime = "nodejs";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function sameOrigin(request: NextRequest) {
  return request.headers.get("origin") === request.nextUrl.origin;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Sign-in request origin was rejected." }, { status: 403 });

  let idToken = "";
  try {
    const body = await request.json();
    if (typeof body?.idToken === "string" && body.idToken.length <= 8192) idToken = body.idToken;
  } catch {
    return NextResponse.json({ error: "A Firebase ID token is required." }, { status: 400 });
  }
  if (!idToken) return NextResponse.json({ error: "A Firebase ID token is required." }, { status: 400 });

  try {
    const auth = getFirebaseAdminAuth();
    const claims = await auth.verifyIdToken(idToken, true);
    const email = claims.email?.trim().toLowerCase();
    if (!email || !claims.email_verified || !isPortfolioAdminEmail(email) || claims.firebase?.sign_in_provider !== "google.com") {
      return NextResponse.json({ error: "This Google account is not authorized for the portfolio dashboard." }, { status: 403 });
    }

    // Supabase needs role=authenticated on Firebase JWTs to select the authenticated RLS role.
    // Only grant that claim after the same server-side allowlist checks above.
    const user = await auth.getUser(claims.uid);
    if (user.customClaims?.role !== "authenticated") {
      await auth.setCustomUserClaims(claims.uid, { ...user.customClaims, role: "authenticated" });
    }
    if (claims.role !== "authenticated") {
      return NextResponse.json({ refreshIdToken: true });
    }

    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn: FIREBASE_SESSION_EXPIRES_IN });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(FIREBASE_SESSION_COOKIE, sessionCookie, cookieOptions(Math.floor(FIREBASE_SESSION_EXPIRES_IN / 1000)));
    response.cookies.set(FIREBASE_ID_TOKEN_COOKIE, idToken, cookieOptions(60 * 60));
    return response;
  } catch (error) {
    console.error("Firebase session creation failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "Could not verify your Google sign-in. Check Firebase configuration and try again." }, { status: 401 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Sign-out request origin was rejected." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(FIREBASE_SESSION_COOKIE, "", cookieOptions(0));
  response.cookies.set(FIREBASE_ID_TOKEN_COOKIE, "", cookieOptions(0));
  return response;
}
