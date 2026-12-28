import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { defaultContent } from "@/lib/defaults";
import { requirePortfolioAdmin } from "@/lib/auth";
import type { SiteContent } from "@/types/portfolio";

export const metadata: Metadata = { title: "Profile · MECHANIZO CMS", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ message?: string; saved?: string }> };
export default async function ProfilePage({ searchParams }: Props) {
  const [{ supabase, user }, { message, saved }] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const { data, error } = await supabase.from("portfolio_settings").select("content").eq("id", 1).maybeSingle();
  const content = { ...defaultContent, ...(data?.content ?? {}) } as SiteContent;
  return <AdminShell name={content.full_name || content.brand || user.email || "Portfolio owner"}>
    <div className="cms-page-heading"><div><p className="eyebrow">THE PERSON BEHIND THE PROJECTS</p><h1>Profile<span className="heading-period">.</span></h1><p>Keep your public introduction current and personal.</p></div></div>
    <AdminNotice message={error?.message ?? message} saved={saved === "1" && !error} positiveLabel="Your profile changes are live." />
    {error ? <div className="cms-empty"><h3>Profile could not be loaded.</h3><p>Your saved profile has not been changed. Reload after checking the Supabase connection.</p></div> : <ProfileForm content={content} />}
  </AdminShell>;
}
