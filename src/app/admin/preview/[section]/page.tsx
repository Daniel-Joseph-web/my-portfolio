import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Eye, FileText, ImagePlus, LockKeyhole, Mail, Plus, Settings2, Sparkles, type LucideIcon } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: "Dashboard tab preview · Mechanizo", robots: { index: false, follow: false } };

type PreviewSection = {
  title: string;
  eyebrow: string;
  description: string;
  action: string;
  intro: string;
  fields: string[];
  icon: LucideIcon;
  emptyTitle: string;
  emptyBody: string;
};

const sections: Record<string, PreviewSection> = {
  projects: { title: "Projects", eyebrow: "PORTFOLIO CONTENT", description: "A preview of the project manager, including project details, media and publication workflow.", action: "Add project", intro: "Project details", fields: ["Project title", "Short description", "Problem & solution", "Technologies", "Project images"], icon: ImagePlus, emptyTitle: "Your project list will appear here", emptyBody: "Published projects and drafts are loaded only in the authenticated dashboard." },
  experience: { title: "Experience", eyebrow: "PORTFOLIO CONTENT", description: "Review the layout for managing experience, contributions, dates and locations.", action: "Add experience", intro: "Experience entry", fields: ["Organization / team", "Role or contribution", "Dates or period", "Location", "Responsibilities & outcomes"], icon: FileText, emptyTitle: "No experience records in this preview", emptyBody: "Real content is not loaded here. Sign in to view and manage saved entries." },
  lab: { title: "Engineering Lab", eyebrow: "TECHNICAL WORK", description: "A read-only look at the experiment manager for hardware, simulations, documentation and test results.", action: "Add experiment", intro: "Experiment details", fields: ["Experiment title", "Experiment type", "Notes & test results", "Media attachments"], icon: ImagePlus, emptyTitle: "Lab entries appear here", emptyBody: "This public preview contains no portfolio records or uploaded media." },
  skills: { title: "Skills & Technologies", eyebrow: "PORTFOLIO CONTENT", description: "See how engineering skills can be arranged into groups for the portfolio.", action: "Add skill group", intro: "Skill group", fields: ["Group name", "Skills and technologies", "Display order"], icon: Settings2, emptyTitle: "Skill groups are not loaded in preview", emptyBody: "Actual skills and publication state are visible after administrator sign-in." },
  articles: { title: "Articles", eyebrow: "WRITING & DOCUMENTATION", description: "A preview of the technical article editor and its publishing workflow.", action: "Write article", intro: "Article details", fields: ["Article title", "Page slug", "Short description", "Article body", "Year or external link"], icon: FileText, emptyTitle: "Articles will appear here", emptyBody: "No real article content is displayed in this read-only preview." },
  achievements: { title: "Achievements", eyebrow: "CREDENTIALS & AWARDS", description: "A preview of the credentials manager, including verification details and supporting media.", action: "Add achievement", intro: "Achievement details", fields: ["Achievement title", "Issuing organization", "Date earned", "Verification URL", "Supporting files"], icon: FileText, emptyTitle: "No achievements loaded", emptyBody: "The preview doesn't invent awards, certificates, or qualifications." },
  profile: { title: "Profile", eyebrow: "YOUR PORTFOLIO IDENTITY", description: "See the profile editor layout for portfolio identity, biography, contact and social links.", action: "Edit profile", intro: "Profile fields", fields: ["Name and role", "Short biography", "Location", "Email and contact", "Social profile links"], icon: Settings2, emptyTitle: "Profile data is protected", emptyBody: "This preview shows field structure only; it does not expose saved profile details." },
  documents: { title: "CV & Documents", eyebrow: "PORTFOLIO FILES", description: "A read-only preview of the document library for CVs, reports and shareable files.", action: "Add document", intro: "Document details", fields: ["Document title", "Document type", "Description", "File upload or URL", "Public visibility"], icon: FileText, emptyTitle: "Your document library is private", emptyBody: "No real files or download links are exposed in the public preview." },
  messages: { title: "Messages", eyebrow: "INBOX", description: "See the inbox layout for visitor messages, with the real message data kept private.", action: "Inbox settings", intro: "Inbox overview", fields: ["Unread messages", "Sender details", "Message contents", "Received date", "Read / archive controls"], icon: Mail, emptyTitle: "Messages are private", emptyBody: "This preview never displays visitor submissions. Sign in to open the secured inbox." },
  settings: { title: "Settings", eyebrow: "WORKSPACE PREFERENCES", description: "A read-only look at site-wide portfolio settings and connected public links.", action: "Manage settings", intro: "Settings areas", fields: ["Portfolio identity", "Public profile links", "Section visibility", "SEO and metadata", "Preview and publishing"], icon: Settings2, emptyTitle: "Settings are not loaded here", emptyBody: "Saved settings can only be reviewed and changed inside the authenticated workspace." },
};

export default async function AdminTabPreview({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const config = sections[section];
  if (!config) return <AdminShell name="Read-only preview" preview><div className="cms-page-heading"><div><p className="eyebrow">DASHBOARD PREVIEW</p><h1>Tab not found<span className="heading-period">.</span></h1><p>Choose one of the dashboard tabs from the sidebar.</p></div></div><Link className="button button--primary" href="/admin/preview">Back to overview <ArrowRight size={15} /></Link></AdminShell>;
  const Icon = config.icon;

  return <AdminShell name="Read-only preview" preview>
    <div className="admin-preview-banner"><Sparkles size={17} /><span><strong>Read-only dashboard preview</strong><small>Layout and example fields only. No live data is shown or changed.</small></span><Link href="/admin/sign-in">Sign in for your content <ArrowRight size={14} /></Link></div>
    <div className="cms-page-heading"><div><p className="eyebrow">{config.eyebrow}</p><h1>{config.title}<span className="heading-period">.</span></h1><p>{config.description}</p></div><span className="cms-date"><Eye size={14} /> Preview mode</span></div>

    <div className="preview-tab-status"><span className="preview-tab-icon"><Icon size={18} /></span><div><strong>{config.title} workspace</strong><small>Design preview · not connected to portfolio data</small></div><span className="publish-indicator"><i />READ ONLY</span></div>

    <section className="preview-tab-panel">
      <div className="preview-tab-panel-head"><div><p className="eyebrow">EDITOR LAYOUT</p><h2>{config.intro}</h2></div><button className="button button--primary" type="button" disabled><Plus size={15} />{config.action}</button></div>
      <div className="preview-fields-grid">{config.fields.map((field, index) => <div className="preview-field-card" key={field}><span className="preview-field-index">{String(index + 1).padStart(2, "0")}</span><span><strong>{field}</strong><small>{index === 0 ? "Required field" : index === config.fields.length - 1 ? "Optional" : "Portfolio content"}</small></span></div>)}</div>
      <div className="preview-tab-callout"><LockKeyhole size={16} /><span>Inputs and actions are intentionally disabled. This preview cannot edit, publish, upload or delete anything.</span></div>
    </section>

    <section className="preview-empty-panel"><div className="preview-empty-icon"><Icon size={20} /></div><div><p className="eyebrow">CONTENT AREA</p><h2>{config.emptyTitle}</h2><p>{config.emptyBody}</p></div><span className="publish-indicator"><i />NO LIVE DATA</span></section>

    <div className="cms-tip"><Check size={15} /> Preview only: real entries, visitor analytics and private messages remain behind admin sign-in.</div>
    <div className="preview-bottom-link"><span>Want to see your actual saved content?</span><Link href="/admin/sign-in">Go to secure sign-in <ArrowUpRight size={14} /></Link></div>
  </AdminShell>;
}
