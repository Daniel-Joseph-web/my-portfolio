export type SocialLink = {
  label: string;
  url: string;
};

export type Service = {
  title: string;
  description: string;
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
  availability: string;
  portrait_url: string;
  about_heading: string;
  about_body: string;
  focus_areas: string[];
  services: Service[];
  skills: SkillGroup[];
  experience: ExperienceEntry[];
  education: EducationEntry[];
  testimonials: Testimonial[];
  articles: Article[];
  resume_url: string;
  contact_heading: string;
  contact_body: string;
  email: string;
  social_links: SocialLink[];
  site_title: string;
  site_description: string;
  location: string;
};

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  year: string;
  tags: string[];
  project_url: string | null;
  repo_url: string | null;
  cover_image_url: string | null;
  accent: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
};
