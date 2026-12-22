import { createClient } from "@supabase/supabase-js";
import { defaultContent, starterProjects } from "@/lib/defaults";
import type { PortfolioEntry, PortfolioProject, SiteContent } from "@/types/portfolio";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Public read-only client: RLS limits reads to published content. */
function createPublicClient() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export async function getPortfolio(): Promise<{
  content: SiteContent;
  projects: PortfolioProject[];
  entries: PortfolioEntry[];
  configured: boolean;
  published: boolean;
}> {
  const supabase = createPublicClient();
  if (!supabase) {
    return { content: defaultContent, projects: starterProjects, entries: [], configured: false, published: true };
  }

  const [settingsResult, projectsResult, entriesResult] = await Promise.all([
    supabase.from("portfolio_settings").select("content,is_published").eq("id", 1).eq("is_published", true).maybeSingle(),
    supabase.from("projects").select("id,slug,title,subtitle,category,description,problem_statement,solution,media_urls,year,tags,key_features,learning,project_url,repo_url,cover_image_url,accent,is_featured,is_published,sort_order").eq("is_published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("portfolio_entries").select("id,kind,slug,title,summary,body,metadata,media_urls,is_published,sort_order,updated_at").eq("is_published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
  ]);

  const raw = settingsResult.data?.content;
  const base = raw && typeof raw === "object" ? ({ ...defaultContent, ...raw } as SiteContent) : defaultContent;
  const entries = (entriesResult.data ?? []) as PortfolioEntry[];
  const ordered = (kind: PortfolioEntry["kind"]) => entries.filter((entry) => entry.kind === kind);
  const content: SiteContent = entriesResult.error ? base : {
    ...base,
    experience: ordered("experience").map((entry) => ({
      role: entry.title,
      summary: [entry.summary, typeof entry.metadata.responsibilities === "string" ? entry.metadata.responsibilities : ""].filter(Boolean).join("\n"),
      period: String(entry.metadata.period ?? ""),
      organization: String(entry.metadata.organization ?? ""),
      location: String(entry.metadata.location ?? ""),
    })),
    skills: ordered("skill_group").map((entry) => ({
      title: entry.title,
      items: Array.isArray(entry.metadata.items) ? entry.metadata.items.map(String) : [],
    })),
    lab_activities: ordered("lab").map((entry) => ({ title: entry.title, description: [String(entry.metadata.experiment_type ?? ""), entry.summary, String(entry.metadata.test_results ?? "")].filter(Boolean).join(" · "), media_urls: [...entry.media_urls, ...(typeof entry.metadata.video_url === "string" ? [entry.metadata.video_url] : [])] })),
    articles: ordered("article").map((entry) => ({
      title: entry.title,
      summary: entry.summary,
      url: String(entry.metadata.external_url ?? (entry.body.startsWith("http") ? entry.body : entry.slug ? `/articles/${entry.slug}` : "")),
      year: String(entry.metadata.year ?? ""),
    })),
    achievements: ordered("achievement").map((entry) => ({
      title: entry.title,
      details: entry.summary,
      issuer: String(entry.metadata.issuer ?? ""),
      date: String(entry.metadata.date ?? ""),
      media_urls: entry.media_urls,
    })),
  };

  const rows = (projectsResult.data ?? []) as PortfolioProject[];
  return {
    content,
    projects: rows.length > 0 ? rows : projectsResult.error && settingsResult.data?.is_published ? starterProjects : [],
    entries,
    configured: true,
    published: settingsResult.data?.is_published ?? false,
  };
}

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}
