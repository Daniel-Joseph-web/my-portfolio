"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#work", label: "Works" },
];

export function Navbar({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const next = window.scrollY > 88;
      setScrolled((current) => current === next ? current : next);
      if (!next) setOpen(false);
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`nav-wrap${scrolled ? " is-scrolled" : ""}`}>
      <Link className="brand" href="/" aria-label={`${brand} home`} onClick={() => setOpen(false)}>
        <Image className="brand-logo" src="/images/daniel-joseph-mark.png" alt="" width={66} height={22} priority />
        <span className="brand-name">{brand}</span>
      </Link>
      <nav className={`site-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
        ))}
        <a className="mobile-nav-contact" href="#contact" onClick={() => setOpen(false)}>Get in touch <ArrowUpRight size={15} /></a>
      </nav>
      <a className="nav-cta" href="#contact"><span>Get in touch</span><span className="nav-cta-icon"><ArrowUpRight size={17} strokeWidth={2.2} /></span></a>
      <button className="nav-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <span className="nav-scroll-note"><ArrowDownRight size={13} /> Scroll to explore</span>
    </header>
  );
}
