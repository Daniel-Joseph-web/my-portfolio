import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Send the form again with valid details." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Message details are required." }, { status: 400 });
  const data = body as Record<string, unknown>;
  if (typeof data.website === "string" && data.website.trim()) return NextResponse.json({ ok: true });
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const subject = typeof data.subject === "string" ? data.subject.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  if (name.length < 1 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || subject.length < 1 || subject.length > 180 || message.length < 1 || message.length > 8000) {
    return NextResponse.json({ error: "Please check your name, email, subject and message, then try again." }, { status: 400 });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "The contact form is temporarily unavailable. Please email the portfolio owner instead." }, { status: 503 });
  const { error } = await supabase.from("contact_messages").insert({ name, email, subject, message });
  if (error) {
    console.error("Contact message insert failed", error.code);
    return NextResponse.json({ error: "We could not send your message right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
