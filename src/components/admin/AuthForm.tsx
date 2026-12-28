"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";

export function AuthForm({ message }: { message?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(message ?? "");

  async function createServerSession(user: import("firebase/auth").User) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const idToken = await user.getIdToken(attempt > 0);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.refreshIdToken === true && attempt === 0) continue;
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Google sign-in could not be verified.");
      if (result.ok !== true) throw new Error("The Firebase role claim is still refreshing. Please try signing in again.");
      return;
    }
    throw new Error("Your secure session could not be refreshed. Please try signing in again.");
  }

  async function signInWithGoogle() {
    setBusy(true);
    setNotice("");
    try {
      const auth = getFirebaseAuth();
      if (!auth) throw new Error("Firebase Web App configuration is missing in this deployment.");
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      await createServerSession(result.user);
      router.replace("/admin");
    } catch (error) {
      const auth = getFirebaseAuth();
      if (auth?.currentUser && error instanceof Error && error.message.includes("not authorized")) await signOut(auth);
      await fetch("/api/auth/session", { method: "DELETE" }).catch(() => undefined);
      const authCode = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      setNotice(authCode === "auth/unauthorized-domain"
        ? `Firebase sign-in is not enabled for ${window.location.hostname}. Add this hostname in Firebase Console under Authentication → Settings → Authorized domains, then retry.`
        : error instanceof Error ? error.message : "Google sign-in failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft size={16} /> Back to the portfolio</Link>
      <section className="auth-card">
        <Link className="auth-mark" href="/" aria-label="Mechanizo home"><Image src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} /><span>MECHANIZO</span></Link>
        <p className="eyebrow">PORTFOLIO STUDIO · SECURE SIGN IN</p>
        <h1>Welcome back.</h1>
        <p className="auth-lede">Use one of the approved Google accounts to open your private content studio.</p>
        {notice && <div className="auth-message" role="status"><LockKeyhole size={15} />{notice}</div>}
        <button type="button" className="button button--primary auth-submit auth-google-button" disabled={busy} onClick={signInWithGoogle}>
          {busy ? <LoaderCircle className="spin" size={17} /> : <span className="google-mark" aria-hidden="true">G</span>}
          {busy ? "Verifying your Google account…" : "Continue with Google"}
          {!busy && <ArrowRight size={17} />}
        </button>
        <p className="auth-demo-link">Just looking? <Link href="/admin/preview">Preview the dashboard <ArrowRight size={14} /></Link></p>
        <div className="auth-security"><LockKeyhole size={14} /><span>Google identity is checked against the approved dashboard accounts on the server and in Supabase.</span></div>
      </section>
      <p className="auth-footer">© {new Date().getFullYear()} · Made thoughtfully, by you.</p>
    </div>
  );
}
