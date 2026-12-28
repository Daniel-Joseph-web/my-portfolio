import type { Metadata } from "next";
import Link from "next/link";
import { Aperture, ArrowRight, ArrowUpRight, Check, Eye, Layers3, PencilLine, Sparkles } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Dashboard preview · Mechanizo", robots: { index: false, follow: false } };

const previewProjects = [
  { title: "Smart Parking System", category: "Embedded Systems · Automation", live: true },
  { title: "Distance Indicator", category: "Sensor Processing", live: true },
  { title: "Water Tank Controller", category: "Embedded Systems", live: false },
];

export default function AdminDesignPreview() {
  return <AdminShell name="Demo Account" preview>
    <div className="admin-preview-banner"><Sparkles size={17} /><span><strong>Read-only design preview</strong><small>Demo content only. Sign in to manage your real portfolio.</small></span><Link href="/admin/sign-in">Go to sign in <ArrowRight size={14} /></Link></div>
    <div className="cms-page-heading">
      <div><p className="eyebrow">YOUR LITTLE CORNER OF THE INTERNET</p><h1>Good to have you back<span className="heading-period">.</span></h1><p>Everything that makes this portfolio <em>yours</em>, all in one calm place.</p></div>
      <span className="cms-date"><Sparkles size={15} /> Design preview</span>
    </div>

    <section className="cms-welcome-card">
      <div className="welcome-copy"><span className="welcome-label"><span className="status-dot" /> YOUR PORTFOLIO, YOUR WAY</span><h2>The next good thing<br />starts <em>right here.</em></h2><p>Little updates add up. Polish your story, add a project, or bring something new to life.</p><Link className="button button--white" href="/admin/sign-in"><PencilLine size={15} /> Manage your portfolio <ArrowRight size={15} /></Link></div>
      <div className="welcome-orbit" aria-hidden="true"><span /><span /><span /><i><Aperture size={51} strokeWidth={1.1} /></i><small>IDEAS INTO<br />EXPERIENCE</small></div>
      <span className="welcome-watermark" aria-hidden="true">HELLO</span>
    </section>

    <div className="cms-stats-grid">
      <article className="cms-stat-card"><span className="stat-icon"><Aperture size={18} /></span><p>YOUR PROJECTS</p><strong>—</strong><span>Project totals load after administrator sign-in.</span><Link href="/admin/sign-in">View all <ArrowUpRight size={13} /></Link></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--teal"><Layers3 size={18} /></span><p>PORTFOLIO STATUS</p><strong className="stat-status-text">Preview</strong><span>Publication status appears in the secure dashboard.</span><span className="publish-indicator"><i />NOT CONNECTED</span></article>
      <article className="cms-stat-card"><span className="stat-icon stat-icon--pink"><Eye size={18} /></span><p>VISITOR ANALYTICS</p><strong className="stat-visitors-text">Not tracked</strong><span>Real counts are shown after analytics is connected.</span><span className="publish-indicator"><i />NO SAMPLE COUNTS</span></article>
    </div>

    <section className="cms-latest">
      <div className="cms-section-heading"><div><p className="eyebrow">ON YOUR DESK</p><h2>Recent projects</h2></div><Link href="/admin/sign-in">All projects <ArrowRight size={15} /></Link></div>
      <div className="dashboard-project-list">{previewProjects.map((project, index) => <div key={project.title} className="dashboard-project-row"><span className="dashboard-project-num">{String(index + 1).padStart(2, "0")}</span><span className="dashboard-project-icon"><Aperture size={17} /></span><span className="dashboard-project-info"><strong>{project.title}</strong><small>{project.category}</small></span><span className={`publish-indicator${project.live ? " is-live" : ""}`}><i />{project.live ? "LIVE" : "DRAFT"}</span><ArrowUpRight size={15} className="dashboard-project-arrow" /></div>)}</div>
    </section>
    <div className="cms-tip"><Check size={15} /> This preview uses sample data. Nothing here can publish or change your portfolio.</div>
  </AdminShell>;
}
