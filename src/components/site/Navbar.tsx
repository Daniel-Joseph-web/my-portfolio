"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type OptionalSection = "skills" | "experience" | "education" | "writing" | "testimonials" | "achievements" | "documents";
type NavLink = { href: string; label: string; cta?: boolean; section?: OptionalSection };
const links: NavLink[] = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#work", label: "Featured Projects" },
  { href: "#skills", label: "Skills", section: "skills" },
  { href: "#experience", label: "Experience", section: "experience" },
  { href: "#education", label: "Education", section: "education" },
  { href: "#lab", label: "Engineering Lab" },
  { href: "#github", label: "GitHub Dashboard" },
  { href: "#services", label: "Services" },
  { href: "#writing", label: "Writing", section: "writing" },
  { href: "#achievements", label: "Achievements", section: "achievements" },
  { href: "#documents", label: "CV & Documents", section: "documents" },
  { href: "#testimonials", label: "Testimonials", section: "testimonials" },
  { href: "#contact", label: "Get In Touch", cta: true },
];

export function Navbar({ brand, visibleSections = {} }: { brand: string; visibleSections?: Partial<Record<OptionalSection, boolean>> }) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#top");
  const visibleLinks = useMemo(() => links.filter((link) => !link.section || visibleSections[link.section] !== false), [visibleSections]);

  useEffect(() => {
    const targets = visibleLinks.map((link) => link.href);
    const updateActiveSection = () => {
      let nextActive = "#top";
      for (const href of targets) {
        const section = document.querySelector<HTMLElement>(href);
        if (section && section.getBoundingClientRect().top <= 128) nextActive = href;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) nextActive = "#contact";
      setActiveHref((current) => current === nextActive ? current : nextActive);
    };
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => { window.removeEventListener("scroll", updateActiveSection); window.removeEventListener("resize", updateActiveSection); };
  }, [visibleLinks]);

  return <header className="nav-wrap">
    <Link className="brand" href="/" aria-label={`${brand} home`} onClick={() => setOpen(false)}><Image className="brand-logo" src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} priority /><span className="brand-name">{brand}</span></Link>
    <nav className={`site-nav${open ? " is-open" : ""}`} aria-label="Main navigation">{visibleLinks.map((link) => <a key={link.href} className={`${link.cta ? "nav-cta" : ""}${activeHref === link.href ? " is-active" : ""}`.trim()} href={link.href} aria-current={activeHref === link.href ? "location" : undefined} onClick={() => { setActiveHref(link.href); setOpen(false); }}>{link.cta ? <><span>{link.label}</span><span className="nav-cta-icon"><ArrowRight size={17} strokeWidth={2.2} /></span></> : link.label}</a>)}</nav>
    <button className="nav-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
  </header>;
}
