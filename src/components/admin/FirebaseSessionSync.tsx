"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { onIdTokenChanged, signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";

export function FirebaseSessionSync() {
  const router = useRouter();
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    let syncing = false;
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (!user || syncing) return;
      syncing = true;
      let refreshDashboard = false;
      try {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const idToken = await user.getIdToken(attempt > 0);
          const response = await fetch("/api/auth/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
          });
          if (response.status === 403) {
            await signOut(auth);
            router.replace("/admin/sign-in?message=This%20Google%20account%20is%20not%20authorized.");
            break;
          }
          const result = await response.json().catch(() => ({}));
          if (response.ok && result.refreshIdToken === true && attempt === 0) {
            refreshDashboard = true;
            continue;
          }
          if (response.ok && result.ok === true && refreshDashboard) router.refresh();
          break;
        }
      } catch {
        // Keep the current session; the next ID-token refresh will retry the sync.
      } finally {
        syncing = false;
      }
    });
    return unsubscribe;
  }, [router]);

  return null;
}
