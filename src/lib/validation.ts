import { z } from "zod";

const optionalHttpsUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || /^https?:\/\//i.test(value), "Use a full http or https link.")
  .transform((value) => value || null);

export const projectInput = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(1).max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .transform((value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))
    .refine((value) => value.length > 0, "Add a project name."),
  subtitle: z.string().trim().max(180).default(""),
  category: z.string().trim().max(120).default(""),
  description: z.string().trim().max(1800).default(""),
  year: z.string().trim().max(20).default(""),
  tags: z.string().trim().max(300).default(""),
  key_features: z.string().trim().max(1600).default(""),
  learning: z.string().trim().max(1200).default(""),
  project_url: optionalHttpsUrl,
  repo_url: optionalHttpsUrl,
  cover_image_url: optionalHttpsUrl,
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#6957e8"),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(-1000).max(1000).default(0),
});
