import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Mirrors the CHECK constraints on public.contact_messages. */
const LIMITS = { name: 120, email: 254, subject: 180, message: 8000 } as const;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactPayload = { name: string; email: string; subject: string; message: string };

function fail(error: string, status: number, code: string) {
  return NextResponse.json({ ok: false, error, code }, { status });
}

/**
 * Postgres failure codes mapped to something the visitor can act on. Without
 * this, every database problem looked like the same vague 503 — which is how a
 * broken email CHECK constraint went unnoticed for the whole life of the form.
 */
const DATABASE_FAILURES: Record<string, { code: string; error: string; status: number }> = {
  "42P01": {
    code: "not_provisioned",
    error: "The contact inbox is not set up yet, so this form cannot deliver messages. Please use the email address below.",
    status: 503,
  },
  "42501": {
    code: "not_permitted",
    error: "The contact form is not allowed to save messages right now. Please use the email address below.",
    status: 503,
  },
  "23514": {
    code: "rejected",
    error: "The message was rejected by a database validation rule. Please use the email address below.",
    status: 503,
  },
  23505: {
    code: "duplicate",
    error: "That message looks like a duplicate of one already received. Please use the email address below if it is urgent.",
    status: 409,
  },
};

/** Optional email notification. No-ops unless both env vars are configured. */
async function notifyOwner(payload: ContactPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFICATION_EMAIL;
  if (!apiKey || !to) return false;

  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio Enquiries <onboarding@resend.dev>";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: payload.email,
        subject: `Portfolio enquiry: ${payload.subject}`,
        text: `${payload.name} <${payload.email}>\n\n${payload.message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error("Contact notification rejected", response.status, await response.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (error) {
    // A failed notification must never fail the visitor's submission.
    console.error("Contact notification failed", error instanceof Error ? error.message : error);
    return false;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Send the form again with valid details.", 400, "invalid_json");
  }
  if (!body || typeof body !== "object") return fail("Message details are required.", 400, "missing_body");

  const data = body as Record<string, unknown>;

  // Honeypot: bots fill the hidden field. Pretend it worked, but leave a trace
  // so a false positive (autofill) is diagnosable instead of invisible.
  if (typeof data.website === "string" && data.website.trim()) {
    console.warn("Contact submission discarded by honeypot", { websiteLength: data.website.trim().length });
    return NextResponse.json({ ok: true, delivered: false }, { status: 201 });
  }

  const payload: ContactPayload = {
    name: typeof data.name === "string" ? data.name.trim() : "",
    email: typeof data.email === "string" ? data.email.trim().toLowerCase() : "",
    subject: typeof data.subject === "string" ? data.subject.trim() : "",
    message: typeof data.message === "string" ? data.message.trim() : "",
  };

  const valid =
    payload.name.length >= 1 &&
    payload.name.length <= LIMITS.name &&
    payload.email.length <= LIMITS.email &&
    EMAIL_PATTERN.test(payload.email) &&
    payload.subject.length >= 1 &&
    payload.subject.length <= LIMITS.subject &&
    payload.message.length >= 1 &&
    payload.message.length <= LIMITS.message;

  if (!valid) {
    return fail("Please check your name, email, subject and message, then try again.", 400, "invalid_fields");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    console.error("Contact insert skipped: Supabase environment variables are missing");
    return fail(
      "The contact form is temporarily unavailable. Please use the email address below.",
      503,
      "not_configured",
    );
  }

  const { error } = await supabase.from("contact_messages").insert({
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
  });

  if (error) {
    console.error("Contact message insert failed", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    const known = error.code ? DATABASE_FAILURES[error.code] : undefined;
    return fail(
      known?.error ?? "We could not send your message right now. Please use the email address below.",
      known?.status ?? 503,
      known?.code ?? "insert_failed",
    );
  }

  const notified = await notifyOwner(payload);
  return NextResponse.json({ ok: true, delivered: true, notified }, { status: 201 });
}
