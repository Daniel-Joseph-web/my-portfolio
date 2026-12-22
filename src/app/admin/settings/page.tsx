import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { defaultContent } from "@/lib/defaults";
import { requirePortfolioAdmin } from "@/lib/auth";
import type { SiteContent } from "@/types/portfolio";

export const metadata: Metadata = { title: "Site content · Portfolio Studio", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ message?: string; saved?: string }> };

export default async function SettingsPage({ searchParams }: Props) {
  const [{ supabase, user }, { message, saved }] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const { data } = await supabase.from("portfolio_settings").select("content").eq("id", 1).maybeSingle();
  const content = { ...defaultContent, ...(data?.content ?? {}) } as SiteContent;
  return <AdminShell name={content.full_name || content.brand || user.email || "Portfolio owner"}>
    <div className="cms-page-heading cms-page-heading--settings"><div><p className="eyebrow">A FEW GOOD WORDS</p><h1>Make it yours<span className="heading-period">.</span></h1><p>A little copy, a few details, and it starts to feel like <em>you</em>.</p></div><span className="settings-kicker">Thoughtful by design <span>✳</span></span></div>
    <AdminNotice message={message} saved={saved === "1"} positiveLabel="Your story is a little more yours." />
    <SettingsForm content={content} />
  </AdminShell>;
}
