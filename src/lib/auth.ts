import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requirePortfolioAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/sign-in?message=Configure%20Supabase%20to%20open%20the%20CMS");

  const { data, error } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  const allowedEmail = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();

  if (error || !email || !allowedEmail || email !== allowedEmail) redirect("/admin/sign-in");
  return { supabase, user: data.user };
}
