import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { AdminShell } from "@/components/admin/AdminShell";
import { EntryManager } from "@/components/admin/EntryManager";
import { defaultContent } from "@/lib/defaults";
import { requirePortfolioAdmin } from "@/lib/auth";
import type { PortfolioEntry, PortfolioEntryKind } from "@/types/portfolio";

const sectionKinds: Record<string, PortfolioEntryKind> = { experience: "experience", lab: "lab", skills: "skill_group", articles: "article", achievements: "achievement", documents: "document" };
const titles: Record<string, string> = { experience: "Experience", lab: "Engineering Lab", skills: "Skills & Technologies", articles: "Articles", achievements: "Achievements", documents: "CV & Documents" };
export const metadata: Metadata = { title: "Content manager · MECHANIZO", robots: { index: false, follow: false } };

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ message?: string; saved?: string }> };

export default async function SectionManagerPage({ params, searchParams }: Props) {
  const [{ section }, { message, saved }] = await Promise.all([params, searchParams]);
  if (section === "profile") redirect("/admin/profile");
  if (section === "messages") redirect("/admin/messages");
  const kind = sectionKinds[section];
  if (!kind) notFound();
  const { supabase, user } = await requirePortfolioAdmin();
  const [{ data: rows, error }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("portfolio_entries").select("id,kind,slug,title,summary,body,metadata,media_urls,is_published,sort_order,updated_at").eq("kind", kind).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("portfolio_settings").select("content").eq("id", 1).maybeSingle(),
  ]);
  const profileContent = { ...defaultContent, ...(settings?.content ?? {}) };
  const label = titles[section];
  return <AdminShell name={profileContent.full_name || profileContent.brand || user.email || "Portfolio owner"}>
    <div className="cms-page-heading"><div><p className="eyebrow">MECHANIZO CONTENT STUDIO</p><h1>{label}<span className="heading-period">.</span></h1><p>Manage, organise and publish this part of your portfolio.</p></div><span className="cms-date">{error ? "—" : rows?.length ?? 0} saved</span></div>
    <AdminNotice message={error ? `Content table unavailable: ${error.message}` : settingsError ? `Site settings unavailable: ${settingsError.message}` : message} saved={saved === "1" && !error && !settingsError} positiveLabel="Your changes have been saved to the portfolio." />
    {error ? <div className="cms-empty"><h3>Could not load this content.</h3><p>Check the Supabase migration and try again. Existing content has not been changed.</p></div> : <EntryManager kind={kind} entries={(rows ?? []) as PortfolioEntry[]} />}
  </AdminShell>;
}
