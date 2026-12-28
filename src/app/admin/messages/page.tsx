import type { Metadata } from "next";
import Link from "next/link";
import { Archive, ArrowUpRight, Inbox, Mail, MailOpen } from "lucide-react";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { AdminShell } from "@/components/admin/AdminShell";
import { defaultContent } from "@/lib/defaults";
import { requirePortfolioAdmin } from "@/lib/auth";
import { MessageActions } from "@/components/admin/MessageActions";

export const metadata: Metadata = { title: "Messages · MECHANIZO CMS", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ message?: string; saved?: string; view?: string }> };
export default async function MessagesPage({ searchParams }: Props) {
  const [{ supabase, user }, query] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const [{ data: settings, error: settingsError }, messagesResult] = await Promise.all([
    supabase.from("portfolio_settings").select("content").eq("id", 1).maybeSingle(),
    supabase.from("contact_messages").select("id,name,email,subject,message,is_read,is_archived,created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const content = { ...defaultContent, ...(settings?.content ?? {}) };
  const allMessages = messagesResult.data ?? [];
  const rows = query.view === "archived" ? allMessages.filter((item) => item.is_archived) : allMessages.filter((item) => !item.is_archived);
  const unread = allMessages.filter((item) => !item.is_read && !item.is_archived).length;
  return <AdminShell name={content.full_name || content.brand || user.email || "Portfolio owner"}>
    <div className="cms-page-heading"><div><p className="eyebrow">A REAL PERSON IS ON THE OTHER END</p><h1>Messages<span className="heading-period">.</span></h1><p>Messages submitted through your public portfolio contact form.</p></div><span className="cms-date"><Mail size={14} /> {messagesResult.error ? "—" : unread} unread</span></div>
    <AdminNotice message={messagesResult.error?.message ?? settingsError?.message ?? query.message} saved={query.saved === "1" && !messagesResult.error && !settingsError} positiveLabel="Message status updated." />
    <nav className="message-filter" aria-label="Message filter"><Link className={query.view !== "archived" ? "active" : ""} href="/admin/messages"><Inbox size={14} /> Inbox <span>{messagesResult.error ? "—" : allMessages.filter((item) => !item.is_archived).length}</span></Link><Link className={query.view === "archived" ? "active" : ""} href="/admin/messages?view=archived"><Archive size={14} /> Archived <span>{messagesResult.error ? "—" : allMessages.filter((item) => item.is_archived).length}</span></Link></nav>
    {messagesResult.error ? <div className="cms-empty"><h3>Messages could not be loaded.</h3><p>Check your Supabase connection and database access policies.</p></div> : rows.length ? <div className="message-list">{rows.map((item) => <article key={item.id} className={`message-card${item.is_read ? " is-read" : " is-unread"}`}><div className="message-card-head"><div className="message-sender"><span className="message-avatar">{item.name.trim().charAt(0).toUpperCase()}</span><div><strong>{item.name}</strong><a href={`mailto:${item.email}`}>{item.email} <ArrowUpRight size={12} /></a></div></div><time dateTime={item.created_at}>{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}</time></div><h2>{item.subject}</h2><p className="message-body">{item.message}</p><MessageActions id={item.id} isRead={item.is_read} isArchived={item.is_archived} /></article>)}</div> : <div className="cms-empty"><MailOpen size={28} /><h3>{query.view === "archived" ? "Nothing archived." : "No messages yet."}</h3><p>When someone sends a message through your public contact form, it will show up here. No sample records are shown.</p></div>}
  </AdminShell>;
}
