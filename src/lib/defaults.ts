import type { PortfolioProject, SiteContent } from "@/types/portfolio";

export const defaultContent: SiteContent = {
  brand: "Daniel Joseph",
  full_name: "Daniel Joseph",
  role: "Engineer",
  hero_eyebrow: "Engineer · Product builder",
  hero_title: "Software Developer,\nEmbedded Systems Developer\n& AI Expert",
  hero_description: "I turn thoughtful ideas into digital experiences people can actually use.",
  availability: "Based in Nigeria · Working everywhere",
  portrait_url: "/images/portrait-cutout.png",
  about_heading: "Curiosity, with a purpose.",
  about_body:
    "I’m Daniel, an engineer who loves exploring the space where solid software meets thoughtful design. I care about the details: how a product feels, the problems it solves, and the people who rely on it.\n\nThis is where I share a few experiments, tools, and ideas I’ve had the joy of bringing to life.",
  focus_areas: [
    "Product engineering",
    "Thoughtful interfaces",
    "Creative problem-solving",
    "Always learning",
  ],
  services: [
    {
      title: "Digital products",
      description: "From an early idea to a thoughtful, working experience.",
    },
    {
      title: "Web engineering",
      description: "Fast, responsive applications built to make everyday things easier.",
    },
    {
      title: "Interface craft",
      description: "Clear, considered interfaces that feel as good as they work.",
    },
  ],
  skills: [
    { title: "Software development", items: ["TypeScript", "Next.js", "Product engineering"] },
    { title: "Embedded systems", items: ["Embedded systems", "Connected devices", "Robotics"] },
    { title: "AI & intelligent products", items: ["Artificial intelligence", "Video intelligence", "AI products"] },
  ],
  experience: [
    { period: "5+ years", role: "Product engineering", organization: "", summary: "Engineering digital products across software development, embedded systems, and AI." },
  ],
  education: [],
  testimonials: [],
  articles: [],
  resume_url: "",
  contact_heading: "Have a good idea?",
  contact_body:
    "I’m always up for a conversation about thoughtful products, interesting problems, and what we could build together.",
  email: "bigsgrace854@gmail.com",
  social_links: [
    { label: "GitHub", url: "https://github.com/Daniel-Joseph-web" },
  ],
  site_title: "Daniel Joseph — Engineer",
  site_description: "Engineer building thoughtful digital experiences.",
  location: "Nigeria",
};

export const starterProjects: PortfolioProject[] = [
  {
    id: "estate-vision",
    slug: "estate-vision",
    title: "Estate Vision",
    subtitle: "Finding the moment that matters.",
    category: "AI · Video intelligence",
    description:
      "A video intelligence product that makes footage easier to search, understand, and act on.",
    year: "2026",
    tags: ["TypeScript", "Next.js", "AI"],
    project_url: null,
    repo_url: "https://github.com/Daniel-Joseph-web/estate-vision",
    cover_image_url: null,
    accent: "#7268ff",
    is_featured: true,
    is_published: true,
    sort_order: 1,
  },
  {
    id: "vera-pay",
    slug: "vera-pay",
    title: "VeraPay",
    subtitle: "Payments that follow the proof.",
    category: "Fintech · Product engineering",
    description:
      "A milestone-gated payment platform exploring how clear verification can bring more confidence to payments.",
    year: "2026",
    tags: ["TypeScript", "Payments", "AI"],
    project_url: null,
    repo_url: "https://github.com/Daniel-Joseph-web/Vera-pay",
    cover_image_url: null,
    accent: "#167c77",
    is_featured: true,
    is_published: true,
    sort_order: 2,
  },
  {
    id: "nifemi",
    slug: "nifemi",
    title: "Nifemi",
    subtitle: "The connected world, thoughtfully built.",
    category: "Engineering · Personal project",
    description:
      "A portfolio exploring embedded systems, artificial intelligence, robotics, and connected devices.",
    year: "2026",
    tags: ["TypeScript", "Next.js", "Engineering"],
    project_url: null,
    repo_url: "https://github.com/Daniel-Joseph-web/NIFEMI",
    cover_image_url: null,
    accent: "#d57942",
    is_featured: true,
    is_published: true,
    sort_order: 3,
  },
];
