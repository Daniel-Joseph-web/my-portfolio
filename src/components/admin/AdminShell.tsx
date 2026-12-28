"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Aperture, BookOpen, BriefcaseBusiness, ChartNoAxesCombined, FileText, FlaskConical, LayoutDashboard, Mail, Settings2, Trophy, UserRound } from "lucide-react";
import { FirebaseSessionSync } from "@/components/admin/FirebaseSessionSync";
import { SignOutButton } from "@/components/admin/SignOutButton";
import type { ReactNode } from "react";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projects", icon: Aperture },
  { href: "/admin/experience", label: "Experience", icon: BriefcaseBusiness },
  { href: "/admin/lab", label: "Engineering Lab", icon: FlaskConical },
  { href: "/admin/skills", label: "Skills & Technologies", icon: Activity },
  { href: "/admin/articles", label: "Articles", icon: BookOpen },
  { href: "/admin/achievements", label: "Achievements", icon: Trophy },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
  { href: "/admin/documents", label: "CV & Documents", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings2 },
];

export function AdminShell({ children, name, preview = false }: { children: ReactNode; name: string; preview?: boolean }) {
  const pathname = usePathname();
  return <div className="admin-frame">
    {!preview && <FirebaseSessionSync />}
    <aside className="admin-sidebar">
      <Link className="admin-brand" href={preview ? "/admin/preview" : "/admin"} aria-label="Mechanizo portfolio studio"><Image className="admin-brand-logo" src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} /><span className="admin-brand-copy">MECHANIZO<small>PORTFOLIO STUDIO</small></span></Link>
      <p className="admin-label">WORKSPACE</p>
      <nav className="admin-nav" aria-label="CMS navigation">{nav.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        if (preview) {
          const previewHref = href === "/admin" ? "/admin/preview" : `/admin/preview${href.slice("/admin".length)}`;
          const previewActive = href === "/admin" ? pathname === "/admin/preview" : pathname === previewHref;
          return <Link key={href} href={previewHref} className={`${previewActive ? "active" : ""} admin-nav-preview-link`} aria-current={previewActive ? "page" : undefined}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{previewActive && <span className="admin-nav-active" />}</Link>;
        }
        return <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{active && <span className="admin-nav-active" />}</Link>;
      })}</nav>
      <div className="admin-sidebar-bottom"><div className="admin-support"><span className="support-icon"><ChartNoAxesCombined size={17} /></span><strong>Built for your work.</strong><p>Projects, experiments and details live in one secure place.</p></div><div className="admin-person"><span className="admin-avatar">{name.trim().charAt(0).toUpperCase() || "D"}</span><span className="admin-person-info"><strong>{name}</strong><small>PORTFOLIO OWNER</small></span></div></div>
    </aside>
    <div className="admin-main-column"><header className="admin-topbar"><span><span className="status-dot" /> {preview ? "READ-ONLY DESIGN PREVIEW" : "PRIVATE WORKSPACE"}</span><div className="admin-top-actions"><Link href="/" target="_blank">View live portfolio <span aria-hidden="true">↗</span></Link>{preview ? <Link className="admin-preview-exit" href="/admin/sign-in">Exit preview</Link> : <SignOutButton />}</div></header><main className="admin-main">{children}</main></div>
  </div>;
}
