"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePortfolioAdmin } from "@/lib/auth";
import { projectInput } from "@/lib/validation";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function splitLines(value: string) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

function splitCards(value: string) {
  return splitLines(value).map((line) => {
    const [title = "", description = ""] = line.split("|").map((piece) => piece.trim());
    return { title, description };
  }).filter((card) => card.title);
}

function splitRows(value: string) {
  return splitLines(value).map((line) => line.split("|").map((piece) => piece.trim()));
}

function fullPath(path: string) {
  revalidatePath(path);
}

export async function signUpAdmin(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const allowed = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/sign-in?message=Supabase%20is%20not%20configured");
  if (!allowed || email !== allowed) redirect("/admin/sign-in?message=This%20email%20is%20not%20authorized");
  if (password.length < 12) redirect("/admin/sign-in?message=Use%20a%20password%20with%20at%20least%2012%20characters");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${siteUrl}/auth/callback?next=/admin` },
  });

  if (error) redirect(`/admin/sign-in?message=${encodeURIComponent(error.message)}`);
  redirect("/admin/sign-in?message=Check%20your%20inbox%20to%20confirm%20your%20admin%20account.");
}

export async function signInAdmin(formData: FormData) {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  const allowed = process.env.PORTFOLIO_ADMIN_EMAIL?.trim().toLowerCase();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/sign-in?message=Supabase%20is%20not%20configured");
  if (!allowed || email !== allowed) redirect("/admin/sign-in?message=This%20email%20is%20not%20authorized");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/admin/sign-in?message=${encodeURIComponent(error.message)}`);
  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/sign-in");
}

export async function saveSiteSettings(formData: FormData) {
  const { supabase } = await requirePortfolioAdmin();
  const content = {
    brand: field(formData, "brand"),
    full_name: field(formData, "brand"),
    role: field(formData, "role"),
    hero_eyebrow: field(formData, "hero_eyebrow"),
    hero_title: field(formData, "hero_title"),
    hero_description: field(formData, "hero_description"),
    availability: field(formData, "availability"),
    portrait_url: field(formData, "portrait_url"),
    about_heading: field(formData, "about_heading"),
    about_body: field(formData, "about_body"),
    focus_areas: splitLines(field(formData, "focus_areas")),
    services: splitCards(field(formData, "services")),
    skills: splitRows(field(formData, "skills")).map(([title = "", items = ""]) => ({ title, items: items.split(",").map((item) => item.trim()).filter(Boolean) })).filter((group) => group.title && group.items.length),
    experience: splitRows(field(formData, "experience")).map(([period = "", role = "", organization = "", summary = ""]) => ({ period, role, organization, summary })).filter((entry) => entry.role),
    education: splitRows(field(formData, "education")).map(([qualification = "", institution = "", period = "", details = ""]) => ({ qualification, institution, period, details })).filter((entry) => entry.qualification),
    testimonials: splitRows(field(formData, "testimonials")).map(([quote = "", author = "", role = ""]) => ({ quote, author, role })).filter((entry) => entry.quote && entry.author),
    articles: splitRows(field(formData, "articles")).map(([title = "", summary = "", url = "", year = ""]) => ({ title, summary, url, year })).filter((entry) => entry.title),
    resume_url: field(formData, "resume_url"),
    contact_heading: field(formData, "contact_heading"),
    contact_body: field(formData, "contact_body"),
    email: field(formData, "email"),
    social_links: splitCards(field(formData, "social_links")).map(({ title, description }) => ({ label: title, url: description })),
    site_title: field(formData, "site_title"),
    site_description: field(formData, "site_description"),
    location: field(formData, "location"),
  };

  if (content.brand.length > 100 || content.hero_title.length > 180 || content.about_body.length > 5000 || field(formData, "skills").length > 2400 || field(formData, "experience").length > 3000 || field(formData, "education").length > 2400 || field(formData, "testimonials").length > 3000 || field(formData, "articles").length > 3000) {
    redirect("/admin/settings?message=Some%20content%20is%20longer%20than%20the%20allowed%20limit");
  }
  const resourceLinks = [content.resume_url, ...content.articles.map((article) => article.url)].filter(Boolean);
  if (resourceLinks.some((url) => !/^https?:\/\//i.test(url) || url.length > 2048)) {
    redirect("/admin/settings?message=Use%20full%20http%20or%20https%20links%20for%20your%20CV%20and%20articles");
  }
  if (content.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)) {
    redirect("/admin/settings?message=Please%20enter%20a%20valid%20contact%20email");
  }
  if (content.portrait_url && !content.portrait_url.startsWith("/") && !/^https:\/\//i.test(content.portrait_url)) {
    redirect("/admin/settings?message=Portrait%20URL%20must%20start%20with%20%2F%20or%20https%3A%2F%2F");
  }

  const { error } = await supabase
    .from("portfolio_settings")
    .upsert({ id: 1, content }, { onConflict: "id" })
    .select("id")
    .single();
  if (error) redirect(`/admin/settings?message=${encodeURIComponent(error.message)}`);
  fullPath("/");
  fullPath("/admin");
  fullPath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function setSitePublished(formData: FormData) {
  const { supabase } = await requirePortfolioAdmin();
  const isPublished = field(formData, "published") === "true";
  const { error } = await supabase
    .from("portfolio_settings")
    .update({ is_published: isPublished })
    .eq("id", 1)
    .select("id")
    .single();
  if (error) redirect(`/admin?message=${encodeURIComponent(error.message)}`);
  fullPath("/");
  fullPath("/admin");
  redirect("/admin?saved=1");
}

export async function saveProject(formData: FormData) {
  const { supabase } = await requirePortfolioAdmin();
  const parsed = projectInput.safeParse({
    id: field(formData, "id"),
    title: field(formData, "title"),
    slug: field(formData, "slug"),
    subtitle: field(formData, "subtitle"),
    category: field(formData, "category"),
    description: field(formData, "description"),
    year: field(formData, "year"),
    tags: field(formData, "tags"),
    project_url: field(formData, "project_url"),
    repo_url: field(formData, "repo_url"),
    cover_image_url: field(formData, "cover_image_url"),
    accent: field(formData, "accent") || "#6957e8",
    is_featured: formData.get("is_featured") === "on",
    is_published: formData.get("is_published") === "on",
    sort_order: field(formData, "sort_order") || "0",
  });
  if (!parsed.success) redirect(`/admin/projects?message=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Please check the project details")}`);

  const { id, tags, ...input } = parsed.data;
  const project = { ...input, tags: splitLines(tags.replaceAll(",", "\n")) };
  const query = id
    ? supabase.from("projects").update(project).eq("id", id)
    : supabase.from("projects").insert(project);
  const { error } = await query.select("id").single();
  if (error) redirect(`/admin/projects?message=${encodeURIComponent(error.message)}`);

  fullPath("/");
  fullPath("/admin");
  fullPath("/admin/projects");
  redirect("/admin/projects?saved=1");
}

export async function deleteProject(formData: FormData) {
  const { supabase } = await requirePortfolioAdmin();
  const id = field(formData, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/admin/projects?message=Invalid%20project");
  const { error } = await supabase.from("projects").delete().eq("id", id).select("id").single();
  if (error) redirect(`/admin/projects?message=${encodeURIComponent(error.message)}`);
  fullPath("/");
  fullPath("/admin/projects");
  redirect("/admin/projects?saved=1");
}
