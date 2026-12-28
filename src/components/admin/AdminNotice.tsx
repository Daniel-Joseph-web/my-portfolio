import Link from "next/link";
import { ArrowUpRight, Check, CircleAlert } from "lucide-react";

export function AdminNotice({ message, saved, positiveLabel = "Your changes are saved." }: { message?: string; saved?: boolean; positiveLabel?: string }) {
  if (saved) return <div className="cms-notice cms-notice--success" role="status"><Check size={16} /> {positiveLabel} <Link href="/">View portfolio <ArrowUpRight size={14} /></Link></div>;
  if (!message) return null;
  const displayMessage = /permission denied for function admin_portfolio_metrics/i.test(message)
    ? "Supabase accepted the Firebase token, but it is not using the authenticated database role. Deploy the current Firebase session update, then sign out and back in so the token receives role=authenticated. Do not grant this function to anon."
    : /no suitable key or wrong key type/i.test(message)
      ? "Supabase could not validate the Firebase sign-in token. In Supabase Authentication → Third-Party Auth, confirm the Firebase integration uses the same Firebase Project ID as NEXT_PUBLIC_FIREBASE_PROJECT_ID, then sign out and back in."
      : message;
  return <div className="cms-notice cms-notice--error" role="alert"><CircleAlert size={16} /> {displayMessage}</div>;
}
