"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle, Mail } from "lucide-react";

type Outcome =
  | { kind: "idle" }
  | { kind: "sent" }
  | { kind: "error"; message: string; mailto: string };

export function ContactForm({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const fallback = `mailto:${email}?subject=${encodeURIComponent(values.subject || "Portfolio enquiry")}&body=${encodeURIComponent(`${values.message || ""}\n\n— ${values.name || "Visitor"} (${values.email || ""})`)}`;
    const failed = (message: string): Outcome => ({ kind: "error", message, mailto: fallback });

    setBusy(true);
    setOutcome({ kind: "idle" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: AbortSignal.timeout(20000),
      });

      // Never assume JSON: a platform error page would otherwise throw an
      // unrelated "Unexpected token '<'" at the visitor.
      const raw = await response.text();
      let result: { ok?: boolean; error?: string; code?: string; delivered?: boolean } = {};
      if (raw) {
        try {
          result = JSON.parse(raw) as typeof result;
        } catch {
          setOutcome(failed("The contact service returned an unexpected response. Please use the email link below."));
          return;
        }
      }

      if (!response.ok || !result.ok) {
        setOutcome(failed(result.error || "Your message could not be sent. Please use the email link below."));
        return;
      }

      // Spam protection accepts and drops suspicious submissions. If that ever
      // trips a real message, the fallback keeps it from disappearing silently.
      if (result.delivered === false) {
        setOutcome(failed("Your message was not saved — spam protection may have flagged it. Please use the email link below."));
        return;
      }

      setOutcome({ kind: "sent" });
      form.reset();
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      setOutcome(
        failed(
          timedOut
            ? "The contact service took too long to respond. Please use the email link below."
            : "Your message could not be sent — check your connection, then use the email link below.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label><span>Your name</span><input name="name" autoComplete="name" placeholder="Your name" minLength={1} maxLength={120} required disabled={busy} /></label>
      <label><span>Your email</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required disabled={busy} /></label>
      <label><span>Subject</span><input name="subject" placeholder="What would you like to discuss?" minLength={1} maxLength={180} required disabled={busy} /></label>
      <label><span>Your message</span><textarea name="message" rows={4} placeholder="Tell me a little about it…" minLength={1} maxLength={8000} required disabled={busy} /></label>
      <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button type="submit" className="contact-submit" disabled={busy}>{busy ? "Sending…" : "Send Message"}{busy ? <LoaderCircle size={16} className="spin" /> : <ArrowUpRight size={17} />}</button>
      <div className="contact-form-status" role="status" aria-live="polite">
        {outcome.kind === "sent" && <p className="contact-form-note has-success">Message sent. Thank you for reaching out — your note is now in the portfolio inbox.</p>}
        {outcome.kind === "error" && <>
          <p className="contact-form-note has-error">{outcome.message}</p>
          <a className="contact-form-fallback" href={outcome.mailto}><Mail size={13} /> Email {email} instead</a>
        </>}
        {outcome.kind === "idle" && <p className="contact-form-note">Your message is delivered securely to the portfolio inbox. You can also email {email}.</p>}
      </div>
    </form>
  );
}
