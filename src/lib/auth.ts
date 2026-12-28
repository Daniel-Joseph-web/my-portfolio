import "server-only";

import { cookies } from "next/headers";
import type { Auth, DecodedIdToken } from "firebase-admin/auth";
import { redirect } from "next/navigation";
import { isPortfolioAdminEmail } from "@/lib/admin-access";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import { FIREBASE_ID_TOKEN_COOKIE, FIREBASE_SESSION_COOKIE } from "@/lib/firebase/cookies";
import { createFirebaseSupabaseServerClient } from "@/lib/supabase/server";

function signIn(message?: string): never {
  redirect(message ? `/admin/sign-in?message=${encodeURIComponent(message)}` : "/admin/sign-in");
}

async function getPortfolioAdmin() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(FIREBASE_SESSION_COOKIE)?.value;
  const idToken = cookieStore.get(FIREBASE_ID_TOKEN_COOKIE)?.value;
  if (!sessionCookie || !idToken) return null;

  let firebaseAuth: Auth;
  try {
    firebaseAuth = getFirebaseAdminAuth();
  } catch {
    return null;
  }

  let sessionClaims: DecodedIdToken;
  let tokenClaims: DecodedIdToken;
  try {
    [sessionClaims, tokenClaims] = await Promise.all([
      firebaseAuth.verifySessionCookie(sessionCookie, true),
      firebaseAuth.verifyIdToken(idToken, true),
    ]);
  } catch {
    return null;
  }

  const email = tokenClaims.email?.trim().toLowerCase();
  const sessionEmail = sessionClaims.email?.trim().toLowerCase();
  const provider = tokenClaims.firebase?.sign_in_provider;
  if (
    sessionClaims.uid !== tokenClaims.uid ||
    !email ||
    email !== sessionEmail ||
    !tokenClaims.email_verified ||
    !isPortfolioAdminEmail(email) ||
    provider !== "google.com"
  ) return null;

  const supabase = createFirebaseSupabaseServerClient(idToken);
  if (!supabase) return null;
  return { supabase, user: { id: tokenClaims.uid, email } };
}

export async function requirePortfolioAdmin() {
  const admin = await getPortfolioAdmin();
  if (!admin) signIn();
  return admin;
}
