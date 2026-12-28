export type PortfolioTheme = "orange" | "violet" | "blue" | "teal" | "rose";

export type SocialLink = {
  label: string;
  url: string;
};

export type Service = {
  title: string;
  description: string;
  media_urls?: string[];
};

export type Achievement = {
  title: string;
  details: string;
  issuer: string;
  date: string;
  media_urls?: string[];
};

export type SkillGroup = {
  title: string;
  items: string[];
};

export type ExperienceEntry = {
  period: string;
  role: string;
  organization: string;
  summary: string;
  location?: string;
};

export type EducationEntry = {
  qualification: string;
  institution: string;
  period: string;
  details: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

export type Article = {
  title: string;
  summary: string;
  url: string;
  year: string;
};

export type SiteContent = {
  brand: string;
  full_name: string;
  role: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  hero_experience_value: string;
  hero_experience_unit: string;
  hero_experience_caption: string;
  availability: string;
  portrait_url: string;
  about_heading: string;
  about_body: string;
  about_drives_heading: string;
  about_drives: string;
  about_emphasis: string;
  focus_areas: string[];
  projects_heading: string;
  projects_intro: string;
  project_philosophy_heading: string;
  project_philosophy: string;
  project_philosophy_link: string;
  services_heading: string;
  services_intro: string;
  services: Service[];
  skills_heading: string;
  skills_intro: string;
  skills_approach_heading: string;
  skills_approach: string;
  skills: SkillGroup[];
  experience_heading: string;
  experience_intro: string;
  experience_looking_for_heading: string;
  experience_looking_for: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  achievements: Achievement[];
  lab_heading: string;
  lab_intro: string;
  lab_activities: Service[];
  lab_focus: string[];
  lab_note: string;
  lab_emphasis: string;
  testimonials: Testimonial[];
  articles: Article[];
  resume_url: string;
  contact_heading: string;
  contact_body: string;
  contact_closing: string;
  email: string;
  social_links: SocialLink[];
  site_title: string;
  site_description: string;
  location: string;
  theme_accent: PortfolioTheme;
};

export type PortfolioEntryKind = "experience" | "lab" | "skill_group" | "article" | "achievement" | "document";

export type PortfolioEntry = {
  id: string;
  kind: PortfolioEntryKind;
  slug: string | null;
  title: string;
  summary: string;
  body: string;
  metadata: Record<string, unknown>;
  media_urls: string[];
  is_published: boolean;
  sort_order: number;
  updated_at?: string;
};

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  problem_statement: string;
  solution: string;
  media_urls: string[];
  year: string;
  tags: string[];
  key_features: string[];
  learning: string;
  project_url: string | null;
  repo_url: string | null;
  cover_image_url: string | null;
  accent: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
};
