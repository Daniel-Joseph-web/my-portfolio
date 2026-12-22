import Link from "next/link";
import { ArrowUpRight, Check, CircleAlert } from "lucide-react";

export function AdminNotice({ message, saved, positiveLabel = "Your changes are saved." }: { message?: string; saved?: boolean; positiveLabel?: string }) {
  if (saved) return <div className="cms-notice cms-notice--success" role="status"><Check size={16} /> {positiveLabel} <Link href="/">View portfolio <ArrowUpRight size={14} /></Link></div>;
  if (!message) return null;
  return <div className="cms-notice cms-notice--error" role="alert"><CircleAlert size={16} /> {message}</div>;
}
