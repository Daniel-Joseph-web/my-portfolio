"use client";

import type { FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";

export function ContactForm({ email }: { email: string }) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const sender = String(form.get("email") ?? "").trim();
    const subject = String(form.get("subject") ?? "").trim() || "Portfolio inquiry";
    const message = String(form.get("message") ?? "").trim();
    const body = `Name: ${name}\nEmail: ${sender}\n\n${message}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label><span>Your name</span><input name="name" autoComplete="name" placeholder="Your name" required /></label>
      <label><span>Your email</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
      <label><span>Subject</span><input name="subject" placeholder="What would you like to discuss?" required /></label>
      <label><span>Your message</span><textarea name="message" rows={4} placeholder="Tell me a little about it…" required /></label>
      <button type="submit" className="contact-submit">Send Message <ArrowUpRight size={17} /></button>
      <p className="contact-form-note">Your email app will open with the message ready to send.</p>
    </form>
  );
}
