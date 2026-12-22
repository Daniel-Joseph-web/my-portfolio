"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "#about", label: "About" },
  { href: "#services", label: "What I do" },
  { href: "#work", label: "Selected work" },
];

export function Navbar({ brand }: { brand: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav-wrap">
      <Link className="brand" href="/" aria-label={`${brand} home`} onClick={() => setOpen(false)}>
        <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
        <span>{brand}</span><span className="brand-period">.</span>
      </Link>
      <nav className={`site-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
        ))}
        <a className="mobile-nav-contact" href="#contact" onClick={() => setOpen(false)}>Let’s talk <ArrowUpRight size={15} /></a>
      </nav>
      <a className="nav-cta" href="#contact"><span>Let’s talk</span><span className="nav-cta-icon"><ArrowUpRight size={17} strokeWidth={2.2} /></span></a>
      <button className="nav-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <span className="nav-scroll-note"><ArrowDownRight size={13} /> Scroll to explore</span>
    </header>
  );
}
