"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Aperture, ArrowLeft, CircleHelp, LayoutDashboard, LogOut, PanelTop, Settings2 } from "lucide-react";
import { signOutAdmin } from "@/app/actions";
import type { ReactNode } from "react";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "My projects", icon: Aperture, exact: false },
  { href: "/admin/settings", label: "Site content", icon: Settings2, exact: false },
];

export function AdminShell({ children, name, preview = false }: { children: ReactNode; name: string; preview?: boolean }) {
  const pathname = usePathname();
  return (
    <div className="admin-frame">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin" aria-label="Mechanizo portfolio studio"><Image className="admin-brand-logo" src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} /><span className="admin-brand-copy">MECHANIZO<small>PORTFOLIO STUDIO</small></span></Link>
        <p className="admin-label">WORKSPACE</p>
        <nav className="admin-nav" aria-label="CMS navigation">
          {nav.map(({ href, label, icon: Icon, exact }) => {
            const active = preview ? exact : exact ? pathname === href : pathname.startsWith(href);
            if (preview) return <span key={href} className={`${active ? "active" : ""} admin-nav-disabled`} aria-disabled="true"><Icon size={17} strokeWidth={1.8} />{label}{active && <span className="admin-nav-active" />}</span>;
            return <Link key={href} href={href} className={active ? "active" : ""}><Icon size={17} strokeWidth={1.8} />{label}{active && <span className="admin-nav-active" />}</Link>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-support"><span className="support-icon"><CircleHelp size={17} /></span><strong>Your space, your story.</strong><p>Keep your work feeling like you. Every little detail counts.</p></div>
          <div className="admin-person"><span className="admin-avatar">{name.trim().charAt(0).toUpperCase() || "D"}</span><span className="admin-person-info"><strong>{name}</strong><small>PORTFOLIO OWNER</small></span></div>
        </div>
      </aside>
      <div className="admin-main-column">
        <header className="admin-topbar">
          <span><span className="status-dot" /> {preview ? "READ-ONLY DESIGN PREVIEW" : "PRIVATE WORKSPACE"}</span>
          <div className="admin-top-actions"><Link href="/" target="_blank"><PanelTop size={15} /> View live portfolio <ArrowLeft size={14} className="admin-view-arrow" /></Link>{preview ? <Link className="admin-preview-exit" href="/admin/sign-in">Exit preview</Link> : <form action={signOutAdmin}><button type="submit" aria-label="Sign out"><LogOut size={16} /></button></form>}</div>
        </header>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
