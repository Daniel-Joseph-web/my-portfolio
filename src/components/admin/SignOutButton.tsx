"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle } from "lucide-react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function handleSignOut() {
    setBusy(true);
    try { await fetch("/api/auth/session", { method: "DELETE" }); } finally {
      const auth = getFirebaseAuth();
      if (auth) await signOut(auth);
      router.replace("/admin/sign-in");
    }
  }
  return <button type="button" onClick={handleSignOut} disabled={busy} aria-label="Sign out">
    {busy ? <LoaderCircle className="spin" size={16} /> : <LogOut size={16} />}
  </button>;
}
