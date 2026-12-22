import { createClient } from "@supabase/supabase-js";
import { defaultContent, starterProjects } from "@/lib/defaults";
import type { PortfolioProject, SiteContent } from "@/types/portfolio";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Public read-only client: RLS limits it to published site content. */
function createPublicClient() {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

export async function getPortfolio(): Promise<{
  content: SiteContent;
  projects: PortfolioProject[];
  configured: boolean;
  published: boolean;
}> {
  const supabase = createPublicClient();
  if (!supabase) {
    return { content: defaultContent, projects: starterProjects, configured: false, published: true };
  }

  const [settingsResult, projectsResult] = await Promise.all([
    supabase
      .from("portfolio_settings")
      .select("content,is_published")
      .eq("id", 1)
      .eq("is_published", true)
      .maybeSingle(),
    supabase
      .from("projects")
      .select(
        "id,slug,title,subtitle,category,description,year,tags,key_features,learning,project_url,repo_url,cover_image_url,accent,is_featured,is_published,sort_order",
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  const raw = settingsResult.data?.content;
  const content = raw && typeof raw === "object" ? ({ ...defaultContent, ...raw } as SiteContent) : defaultContent;
  const rows = (projectsResult.data ?? []) as PortfolioProject[];
  return {
    content,
    projects: rows.length > 0 ? rows : projectsResult.error && settingsResult.data?.is_published ? starterProjects : [],
    configured: true,
    published: settingsResult.data?.is_published ?? false,
  };
}

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}
