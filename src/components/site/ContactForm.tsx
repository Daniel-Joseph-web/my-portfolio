"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

export function ContactForm({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(values.entries())) });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Your message could not be sent. Please try again.");
      setSent(true); setNotice("Message sent. Thank you for reaching out — your note is now in the portfolio inbox."); form.reset();
    } catch (error) { setNotice(error instanceof Error ? error.message : `Please email ${email} if the form is unavailable.`); }
    finally { setBusy(false); }
  }
  return <form className="contact-form" onSubmit={handleSubmit}>
    <label><span>Your name</span><input name="name" autoComplete="name" placeholder="Your name" minLength={1} maxLength={120} required disabled={busy} /></label>
    <label><span>Your email</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={busy} /></label>
    <label><span>Subject</span><input name="subject" placeholder="What would you like to discuss?" minLength={1} maxLength={180} required disabled={busy} /></label>
    <label><span>Your message</span><textarea name="message" rows={4} placeholder="Tell me a little about it…" minLength={1} maxLength={8000} required disabled={busy} /></label>
    <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <button type="submit" className="contact-submit" disabled={busy}>{busy ? "Sending…" : sent ? "Send another message" : "Send Message"}{busy ? <LoaderCircle size={16} className="spin" /> : <ArrowUpRight size={17} />}</button>
    <p className={`contact-form-note${notice && !sent ? " has-error" : ""}`} role="status" aria-live="polite">{notice || `Your message is delivered securely to the portfolio inbox. You can also email ${email}.`}</p>
  </form>;
}
