"use client";

import { createClient } from "@supabase/supabase-js";
import { getFirebaseAuth } from "@/lib/firebase/client";

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured. Add the project URL and publishable key.");
  const firebaseAuth = getFirebaseAuth();

  return createClient(url, key, {
    accessToken: async () => {
      if (!firebaseAuth) return null;
      await firebaseAuth.authStateReady();
      return firebaseAuth.currentUser?.getIdToken() ?? null;
    },
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
