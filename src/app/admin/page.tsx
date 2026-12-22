import type { Metadata } from "next";
import Link from "next/link";
import { Aperture, ArrowRight, ArrowUpRight, Check, Eye, Layers3, PencilLine, Sparkles } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { setSitePublished } from "@/app/actions";
import { requirePortfolioAdmin } from "@/lib/auth";
import { defaultContent } from "@/lib/defaults";

export const metadata: Metadata = { title: "Overview · Portfolio Studio", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ message?: string; saved?: string }> };

export default async function AdminHome({ searchParams }: Props) {
  const [{ supabase, user }, { message, saved }] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const [{ data: settings }, { data: allProjects }] = await Promise.all([
    supabase.from("portfolio_settings").select("content,is_published,updated_at").eq("id", 1).maybeSingle(),
    supabase.from("projects").select("id,title,slug,category,is_published,sort_order").order("sort_order", { ascending: true }),
  ]);
  const content = { ...defaultContent, ...(settings?.content ?? {}) };
  const entries = allProjects ?? [];
  const published = settings?.is_published ?? false;
  const displayName = content.full_name || content.brand || user.email || "Portfolio owner";
  const date = settings?.updated_at ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(settings.updated_at)) : "Your story starts here";

  return <AdminShell name={displayName}>
    <div className="cms-page-heading">
      <div><p className="eyebrow">YOUR LITTLE CORNER OF THE INTERNET</p><h1>Good to have you back<span className="heading-period">.</span></h1><p>Everything that makes this portfolio <em>yours</em>, all in one calm place.</p></div>
      <span className="cms-date"><Sparkles size={15} /> Updated {date}</span>
    </div>
    <AdminNotice message={message} saved={saved === "1"} />

    <section className="cms-welcome-card">
      <div className="welcome-copy"><span className="welcome-label"><span className="status-dot" /> YOUR PORTFOLIO, YOUR WAY</span><h2>The next good thing<br />starts <em>right here.</em></h2><p>Little updates add up. Polish your story, add a project, or bring something new to life.</p><Link className="button button--white" href="/admin/settings"><PencilLine size={15} /> Make it yours <ArrowRight size={15} /></Link></div>
      <div className="welcome-orbit" aria-hidden="true"><span /><span /><span /><i><Aperture size={51} strokeWidth={1.1} /></i><small>IDEAS INTO<br />EXPERIENCE</small></div>
      <span className="welcome-watermark" aria-hidden="true">HELLO</span>
    </section>

    <div className="cms-stats-grid">
      <article className="cms-stat-card"><span className="stat-icon"><Aperture size={18} /></span><p>YOUR PROJECTS</p><strong>{entries.length.toString().padStart(2, "0")}</strong><span>{entries.filter((project) => project.is_published).length} published · {entries.length - entries.filter((project) => project.is_published).length} in progress</span><Link href="/admin/projects">View all <ArrowUpRight size={13} /></Link></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--teal"><Layers3 size={18} /></span><p>PORTFOLIO STATUS</p><strong className="stat-status-text">{published ? "Live" : "Hidden"}</strong><span>{published ? "Visitors can see your portfolio." : "Publish when you're ready to share."}</span><span className={`publish-indicator ${published ? "is-live" : ""}`}><i />{published ? "VISIBLE TO EVERYONE" : "PRIVATE FOR NOW"}</span></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--pink"><Eye size={18} /></span><p>ON THE INTERNET</p><strong className="stat-visitors-text">{published ? "Looking good." : "A work in progress."}</strong><span>Your story is always editable, even when it’s live.</span><form action={setSitePublished} className="publish-toggle"><input type="hidden" name="published" value={String(!published)} /><button className={`toggle-track${published ? " is-on" : ""}`} type="submit" aria-label={published ? "Take portfolio offline" : "Publish portfolio"}><i /></button><span>{published ? "Unpublish site" : "Publish portfolio"}</span><ArrowUpRight size={13} /></form></article>
    </div>

    <section className="cms-latest">
      <div className="cms-section-heading"><div><p className="eyebrow">ON YOUR DESK</p><h2>Recent projects</h2></div><Link href="/admin/projects">All projects <ArrowRight size={15} /></Link></div>
      {entries.length ? <div className="dashboard-project-list">{entries.slice(0, 4).map((project, index) => <Link key={project.id} className="dashboard-project-row" href="/admin/projects"><span className="dashboard-project-num">{String(index + 1).padStart(2, "0")}</span><span className="dashboard-project-icon"><Aperture size={17} /></span><span className="dashboard-project-info"><strong>{project.title}</strong><small>{project.category}</small></span><span className={`publish-indicator${project.is_published ? " is-live" : ""}`}><i />{project.is_published ? "LIVE" : "DRAFT"}</span><ArrowUpRight size={15} className="dashboard-project-arrow" /></Link>)}</div> : <div className="cms-empty-inline"><Aperture size={23} /><span>Start by adding a project. <Link href="/admin/projects">Add one <ArrowRight size={14} /></Link></span></div>}
    </section>
    <div className="cms-tip"><Check size={15} /> Your project stories are hosted in Supabase. A simple edit here is all it takes to change what people see.</div>
  </AdminShell>;
}
