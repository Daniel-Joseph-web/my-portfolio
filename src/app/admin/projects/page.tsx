import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminNotice";
import { ProjectManager } from "@/components/admin/ProjectForm";
import { requirePortfolioAdmin } from "@/lib/auth";

type Props = { searchParams: Promise<{ message?: string; saved?: string }> };
export const metadata: Metadata = { title: "Projects · Portfolio Studio", robots: { index: false, follow: false } };

export default async function ProjectsPage({ searchParams }: Props) {
  const [{ supabase, user }, { message, saved }] = await Promise.all([requirePortfolioAdmin(), searchParams]);
  const [{ data: projects, error: projectsError }, { data: settings, error: settingsError }] = await Promise.all([
    supabase.from("projects").select("id,slug,title,subtitle,category,description,problem_statement,solution,media_urls,year,tags,key_features,learning,project_url,repo_url,cover_image_url,accent,is_featured,is_published,sort_order").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("portfolio_settings").select("content").eq("id", 1).maybeSingle(),
  ]);
  const content = settings?.content as { brand?: string; full_name?: string } | null;
  return <AdminShell name={content?.full_name || content?.brand || user.email || "Portfolio owner"}>
    <div className="cms-page-heading cms-page-heading--projects"><div><p className="eyebrow">THE THINGS YOU’VE MADE</p><h1>Project stories<span className="heading-period">.</span></h1><p>Give each piece of work the space it deserves.</p></div><span className="project-page-count">{projectsError ? "—" : (projects?.length ?? 0).toString().padStart(2, "0")} <small>PROJECTS</small></span></div>
    <AdminNotice message={projectsError?.message ?? settingsError?.message ?? message} saved={saved === "1" && !projectsError && !settingsError} positiveLabel="Project changes saved. Take a look at your portfolio." />
    {projectsError ? <div className="cms-empty"><h3>Projects could not be loaded.</h3><p>Your projects have not been changed. Check the Supabase connection and access policies, then reload this page.</p></div> : <ProjectManager projects={(projects ?? []) as NonNullable<typeof projects>[number][]} />}
  </AdminShell>;
}
