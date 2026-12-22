"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#work", label: "Works" },
  { href: "#services", label: "Services" },
];

export function Navbar({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#top");

  useEffect(() => {
    const targets = [...links.map((link) => link.href), "#contact"];
    const updateActiveSection = () => {
      let nextActive = "#top";
      for (const href of targets) {
        const section = document.querySelector<HTMLElement>(href);
        if (section && section.getBoundingClientRect().top <= 128) nextActive = href;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
        nextActive = "#contact";
      }
      setActiveHref((current) => current === nextActive ? current : nextActive);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <header className="nav-wrap">
      <Link className="brand" href="/" aria-label={`${brand} home`} onClick={() => setOpen(false)}>
        <Image className="brand-logo" src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} priority />
        <span className="brand-name">{brand}</span>
      </Link>
      <nav className={`site-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
        {links.map((link) => (
          <a
            key={link.href}
            className={activeHref === link.href ? "is-active" : undefined}
            href={link.href}
            aria-current={activeHref === link.href ? "location" : undefined}
            onClick={() => { setActiveHref(link.href); setOpen(false); }}
          >{link.label}</a>
        ))}
        <a
          className={`mobile-nav-contact${activeHref === "#contact" ? " is-active" : ""}`}
          href="#contact"
          aria-current={activeHref === "#contact" ? "location" : undefined}
          onClick={() => { setActiveHref("#contact"); setOpen(false); }}
        >Get In Touch <ArrowRight size={15} /></a>
      </nav>
      <a
        className="nav-cta"
        href="#contact"
        aria-current={activeHref === "#contact" ? "location" : undefined}
        onClick={() => setActiveHref("#contact")}
      ><span>Get In Touch</span><span className="nav-cta-icon"><ArrowRight size={17} strokeWidth={2.2} /></span></a>
      <button className="nav-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  );
}
