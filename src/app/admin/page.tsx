import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Aperture, BookOpen, Eye, FileText, Inbox, Layers3, PencilLine, Sparkles, Trophy, UserRound } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { setSitePublished } from "@/app/actions";
import { requirePortfolioAdmin } from "@/lib/auth";
import { defaultContent } from "@/lib/defaults";

export const metadata: Metadata = { title: "Overview · MECHANIZO CMS", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ message?: string; saved?: string }> };
export default async function AdminHome({ searchParams }: Props) {
  const [{ supabase, user }, { message, saved }] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const [{ data: settings, error: settingsError }, { data: projects, error: projectsError }, { data: metricsRows, error: metricsError }, { data: recentMessages, error: messagesError }] = await Promise.all([
    supabase.from("portfolio_settings").select("content,is_published,updated_at").eq("id", 1).maybeSingle(),
    supabase.from("projects").select("id,title,slug,category,is_published,updated_at").order("updated_at", { ascending: false }),
    supabase.rpc("admin_portfolio_metrics"),
    supabase.from("contact_messages").select("id,name,email,subject,message,created_at,is_read").eq("is_archived", false).order("created_at", { ascending: false }).limit(4),
  ]);
  const content = { ...defaultContent, ...(settings?.content ?? {}) };
  const entries = projects ?? [];
  const settingsUnavailable = Boolean(settingsError || !settings);
  const published = settings?.is_published ?? false;
  const displayName = content.full_name || content.brand || user.email || "Portfolio owner";
  const metrics = Array.isArray(metricsRows) ? metricsRows[0] : metricsRows;
  const visitors = Number(metrics?.visitor_count ?? 0);
  const downloads = Number(metrics?.cv_download_count ?? 0);
  const messageCount = Number(metrics?.message_count ?? 0);
  const unread = Number(metrics?.unread_count ?? 0);
  const updatedAt = settingsUnavailable ? "Unavailable" : settings?.updated_at ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(settings.updated_at)) : "Not recorded";
  const quickLinks = [
    { href: "/admin/projects", title: "Add a project", description: "Share what you are building", icon: Aperture },
    { href: "/admin/profile", title: "Update profile", description: "Keep your details current", icon: UserRound },
    { href: "/admin/lab", title: "Document an experiment", description: "Add lab notes and media", icon: Layers3 },
    { href: "/admin/articles", title: "Write an article", description: "Publish technical notes", icon: BookOpen },
    { href: "/admin/achievements", title: "Add a credential", description: "Share verified achievements", icon: Trophy },
    { href: "/admin/documents", title: "Manage documents", description: "Add a CV or technical file", icon: FileText },
  ];
  return <AdminShell name={displayName}>
    <div className="cms-page-heading"><div><p className="eyebrow">MECHANIZO · PORTFOLIO CONTROL</p><h1>Overview<span className="heading-period">.</span></h1><p>Your content, messages and actual portfolio activity.</p></div><span className="cms-date"><Sparkles size={14} /> Last profile update: {updatedAt}</span></div>
    <AdminNotice message={(settingsError || projectsError || metricsError || messagesError)?.message || (!settings ? "Portfolio settings could not be found." : message)} saved={saved === "1" && !settingsUnavailable && !projectsError && !metricsError && !messagesError} positiveLabel="Changes saved successfully." />
    <section className="cms-welcome-card"><div className="welcome-copy"><span className="welcome-label"><span className="status-dot" /> {settingsUnavailable ? "PORTFOLIO STATUS UNAVAILABLE" : published ? "YOUR PORTFOLIO IS PUBLISHED" : "YOUR PORTFOLIO IS PRIVATE"}</span><h2>Good to have you<br />back, <em>{displayName.split(/\s+/)[0]}.</em></h2><p>Keep your portfolio up to date. Draft changes stay private until you publish them.</p><Link className="button button--white" href="/admin/profile"><PencilLine size={15} /> Edit your profile <ArrowRight size={15} /></Link></div><div className="welcome-orbit" aria-hidden="true"><span /><span /><span /><i><Aperture size={50} strokeWidth={1.1} /></i><small>IDEAS INTO<br />EXPERIENCE</small></div><span className="welcome-watermark" aria-hidden="true">BUILD</span></section>
    <section className="cms-stats-grid" aria-label="Portfolio analytics">
      <article className="cms-stat-card"><span className="stat-icon"><Eye size={18} /></span><p>UNIQUE VISITORS</p><strong>{metricsError ? "—" : visitors.toLocaleString("en-NG")}</strong><span>{visitors ? "Distinct browsers recorded since tracking began." : "No visitor tracking data yet."}</span><span className="publish-indicator"><i />{metricsError ? "ANALYTICS UNAVAILABLE" : visitors ? "LIVE COUNTS" : "AWAITING FIRST VISIT"}</span></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--teal"><Aperture size={18} /></span><p>PROJECTS</p><strong>{projectsError ? "—" : entries.length.toLocaleString("en-NG")}</strong><span>{projectsError ? "Project count unavailable." : `${entries.filter((project) => project.is_published).length} published · ${entries.filter((project) => !project.is_published).length} drafts`}</span><Link href="/admin/projects">Manage projects <ArrowUpRight size={13} /></Link></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--pink"><Inbox size={18} /></span><p>CONTACT MESSAGES</p><strong>{messagesError || metricsError ? "—" : messageCount.toLocaleString("en-NG")}</strong><span>{messagesError || metricsError ? "Message counts unavailable." : messageCount ? `${unread} unread in your inbox.` : "No messages received yet."}</span><Link href="/admin/messages">Open inbox <ArrowUpRight size={13} /></Link></article>
      <article className="cms-stat-card"><span className="stat-icon"><FileText size={18} /></span><p>CV DOWNLOADS</p><strong>{metricsError ? "—" : downloads.toLocaleString("en-NG")}</strong><span>{downloads ? "Recorded clicks on the public CV link." : "No CV downloads recorded yet."}</span><span className="publish-indicator"><i />{metricsError ? "ANALYTICS UNAVAILABLE" : downloads ? "LIVE COUNTS" : "AWAITING FIRST DOWNLOAD"}</span></article>
    </section>
    <section className="cms-latest"><div className="cms-section-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h2>What would you like to work on?</h2></div></div><div className="quick-action-grid">{quickLinks.map(({ href, title, description, icon: Icon }) => <Link href={href} className="quick-action-card" key={href}><span><Icon size={17} /></span><strong>{title}</strong><small>{description}</small><ArrowUpRight size={14} className="quick-action-arrow" /></Link>)}</div></section>
    <div className="overview-two-column"><section className="cms-latest"><div className="cms-section-heading"><div><p className="eyebrow">RECENT INBOX ACTIVITY</p><h2>Latest messages</h2></div><Link href="/admin/messages">View inbox <ArrowRight size={14} /></Link></div>{messagesError ? <p className="cms-empty-inline">Message activity is unavailable right now.</p> : recentMessages?.length ? <div className="dashboard-project-list">{recentMessages.map((item, index) => <Link className="dashboard-project-row" href="/admin/messages" key={item.id}><span className="dashboard-project-num">{String(index + 1).padStart(2, "0")}</span><span className="dashboard-project-icon"><Inbox size={16} /></span><span className="dashboard-project-info"><strong>{item.name} · {item.subject}</strong><small>{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(item.created_at))}{item.is_read ? " · Read" : " · Unread"}</small></span><ArrowUpRight size={14} className="dashboard-project-arrow" /></Link>)}</div> : <div className="cms-empty-inline"><Inbox size={20} /><span>No contact messages yet. This list will fill with real messages from the live contact form.</span></div>}</section>
      <section className="cms-latest"><div className="cms-section-heading"><div><p className="eyebrow">PUBLISHING STATUS</p><h2>Your public portfolio</h2></div><span className={`publish-indicator${published ? " is-live" : ""}`}><i />{settingsUnavailable ? "UNAVAILABLE" : published ? "LIVE" : "PRIVATE"}</span></div><p className="overview-status-copy">{settingsUnavailable ? "Publishing status could not be loaded. Reload the page before changing it." : published ? "The public site is showing published content. Your drafts remain hidden." : "Your portfolio is hidden from visitors until you publish it."}</p>{settingsUnavailable ? <p className="cms-empty-inline">Publishing controls are disabled until site settings load successfully.</p> : <form action={setSitePublished} className="publish-toggle"><input type="hidden" name="published" value={String(!published)} /><button className={`toggle-track${published ? " is-on" : ""}`} type="submit" aria-label={published ? "Unpublish portfolio" : "Publish portfolio"}><i /></button><span>{published ? "Unpublish portfolio" : "Publish portfolio"}</span></form>}<Link className="overview-preview-link" href="/" target="_blank">Preview the public site <ArrowUpRight size={14} /></Link></section></div>
    <section className="cms-latest"><div className="cms-section-heading"><div><p className="eyebrow">CONTENT ACTIVITY</p><h2>Recent portfolio updates</h2></div><Link href="/admin/projects">Manage content <ArrowRight size={14} /></Link></div>{projectsError ? <p className="cms-empty-inline">Recent updates are unavailable right now.</p> : entries.length ? <div className="dashboard-project-list">{entries.slice(0,5).map((project,index)=><Link className="dashboard-project-row" href="/admin/projects" key={project.id}><span className="dashboard-project-num">{String(index+1).padStart(2,"0")}</span><span className="dashboard-project-icon"><Aperture size={16}/></span><span className="dashboard-project-info"><strong>{project.title}</strong><small>{project.is_published?"Published":"Draft"} · Updated {new Intl.DateTimeFormat("en-NG",{dateStyle:"medium"}).format(new Date(project.updated_at))}</small></span><ArrowUpRight size={14} className="dashboard-project-arrow"/></Link>)}</div> : <div className="cms-empty-inline"><Aperture size={20}/><span>No project updates yet. Add your first project to start the activity list.</span></div>}</section>
  </AdminShell>;
}
