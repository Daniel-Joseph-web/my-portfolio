import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Set up · Portfolio Studio", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ message?: string }> };

export default async function SetupPage({ searchParams }: Props) {
  const { message } = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    const allowed = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();
    if (user?.email?.toLowerCase() === allowed) redirect("/admin");
  }
  return <AuthForm setup message={message} />;
}
