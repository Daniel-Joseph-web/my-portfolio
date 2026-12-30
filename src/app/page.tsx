import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowDown, ArrowDownRight, ArrowUpRight, ArrowUpRight as Arrow, Asterisk } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ContactForm } from "@/components/site/ContactForm";
import { SocialIcon } from "@/components/site/SocialIcon";
import { RevealObserver } from "@/components/site/RevealObserver";
import { PortfolioAnalytics } from "@/components/site/PortfolioAnalytics";
import { GitHubDashboard, GitHubDashboardSkeleton } from "@/components/site/GitHubDashboard";
import { resolveGitHubIdentity } from "@/lib/github";
import { defaultContent } from "@/lib/defaults";
import { getPortfolio } from "@/lib/portfolio";
import type { PortfolioEntry, PortfolioProject, SiteContent } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolio();
  if (portfolio.configured && !portfolio.published) {
    return { title: "In the works · Daniel Joseph", description: "A thoughtful update is on its way." };
  }
  return {
    title: portfolio.content.site_title || defaultContent.site_title,
    description: portfolio.content.site_description || defaultContent.site_description,
    openGraph: {
      title: portfolio.content.site_title || defaultContent.site_title,
      description: portfolio.content.site_description || defaultContent.site_description,
    },
  };
}

function ProjectSection({ projects, content }: { projects: PortfolioProject[]; content: SiteContent }) {
  const featured = projects.filter((project) => project.is_featured);
  const cards = (featured.length ? featured : projects).slice(0, 4);
  const github = content.social_links.find((social) => social.label.toLowerCase() === "github")?.url;
  const repoFallback = resolveGitHubIdentity(content).repositoriesUrl;
  return (
    <section className="work-section section-wrap" id="work" aria-labelledby="work-title">
      <div className="section-heading" data-reveal>
        <div><span className="section-index">01 <span>—</span> FEATURED PROJECTS</span><h2 id="work-title">{content.projects_heading}</h2></div>
        <p>{content.projects_intro}</p>
      </div>
      <div className="projects-grid">
        {cards.map((project, index) => <div key={project.id} data-reveal style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}><ProjectCard project={project} index={index} fallbackHref={repoFallback} /></div>)}
      </div>
      {!cards.length && <p className="work-note">New engineering projects are taking shape.</p>}
      <div className="projects-philosophy" data-reveal>
        <div><span className="section-index">PROJECT PHILOSOPHY</span><h3>{content.project_philosophy_heading}</h3><p>{content.project_philosophy}</p></div>
        {github && <a href={github} target="_blank" rel="noreferrer"><SocialIcon label="GitHub" className="social-brand-icon" /><span>{content.project_philosophy_link}</span><ArrowUpRight size={16} /></a>}
      </div>
    </section>
  );
}

function Services({ content }: { content: SiteContent }) {
  return (
    <section className="services-section section-wrap" id="services" aria-labelledby="services-title">
      <div className="services-intro" data-reveal><span className="section-index">AREAS OF COLLABORATION</span><h2 id="services-title">{content.services_heading}</h2><p>{content.services_intro}</p><a href="#contact" className="text-link">Have a challenge? <ArrowUpRight size={16} /></a></div>
      <div className="services-list">
        {content.services.map((service, index) => <article className="service-item" key={`${service.title}-${index}`} data-reveal style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}><span className="service-number">0{index + 1}</span><div><h3>{service.title}</h3><p>{service.description}</p></div><ArrowDownRight size={20} className="service-arrow" /></article>)}
      </div>
      <div className="services-decoration" aria-hidden="true"><Asterisk size={82} strokeWidth={0.7} /></div>
    </section>
  );
}

function SkillsSection({ content }: { content: SiteContent }) {
  if (!content.skills.length) return null;
  return (
    <section className="skills-section section-wrap" id="skills" aria-labelledby="skills-title">
      <div className="details-heading" data-reveal><span className="section-index">SKILLS & TECHNOLOGIES</span><h2 id="skills-title">{content.skills_heading}</h2><p>{content.skills_intro}</p></div>
      <div className="skills-grid">
        {content.skills.map((group, index) => <article className="skill-card" key={group.title} data-reveal style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}><span className="skill-card-index">0{index + 1}</span><h3>{group.title}</h3><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}
      </div>
      <div className="skills-approach" data-reveal><h3>{content.skills_approach_heading}</h3><p>{content.skills_approach}</p></div>
    </section>
  );
}

function ExperienceSection({ content }: { content: SiteContent }) {
  if (!content.experience.length && !content.resume_url) return null;
  return (
    <section className="experience-section section-wrap" id="experience" aria-labelledby="experience-title">
      <div className="experience-heading" data-reveal><span className="section-index">EXPERIENCE & CONTRIBUTIONS</span><h2 id="experience-title">{content.experience_heading}</h2><p>{content.experience_intro}</p></div>
      <div className="experience-list">
        {content.experience.map((entry, index) => <article className="experience-item" key={`${entry.role}-${entry.period}-${index}`} data-reveal style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}><span className="experience-period">{entry.period}</span><div className="experience-copy"><h3>{entry.role}</h3>{(entry.organization || entry.location) && <p className="experience-organization">{[entry.organization,entry.location].filter(Boolean).join(" · ")}</p>}<p>{entry.summary}</p></div><span className="experience-mark" aria-hidden="true"><Asterisk size={22} /></span></article>)}
      </div>
      {content.experience_looking_for && <div className="experience-looking-for" data-reveal><h3>{content.experience_looking_for_heading}</h3><p>{content.experience_looking_for}</p></div>}
      {content.resume_url.startsWith("https://") && <a className="resume-link" data-analytics="cv" href={content.resume_url} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={15} /></a>}
    </section>
  );
}

function EducationSection({ entries }: { entries: SiteContent["education"] }) {
  if (!entries.length) return null;
  return (
    <section className="education-section section-wrap" id="education" aria-labelledby="education-title">
      <div className="details-heading" data-reveal><span className="section-index">EDUCATION & CERTIFICATIONS</span><h2 id="education-title">The learning <em>behind the work.</em></h2></div>
      <div className="education-grid">{entries.map((entry, index) => <article className="education-card" key={`${entry.qualification}-${entry.institution}-${index}`} data-reveal><span>{entry.period}</span><h3>{entry.qualification}</h3><p className="education-institution">{entry.institution}</p>{entry.details && <p>{entry.details}</p>}</article>)}</div>
    </section>
  );
}

function AchievementsSection({ entries }: { entries: SiteContent["achievements"] }) {
  if (!entries.length) return null;
  return <section className="education-section section-wrap" id="achievements" aria-labelledby="achievements-title"><div className="details-heading" data-reveal><span className="section-index">VERIFIED RECOGNITION</span><h2 id="achievements-title">Achievements & credentials.</h2></div><div className="education-grid">{entries.map((entry, index) => <article className="education-card" key={`${entry.title}-${index}`} data-reveal><span>{entry.date}</span><h3>{entry.title}</h3>{entry.issuer && <p className="education-institution">{entry.issuer}</p>}{entry.details && <p>{entry.details}</p>}{entry.media_urls?.map((url) => <a key={url} className="text-link" href={url} target="_blank" rel="noreferrer">View credential <ArrowUpRight size={14} /></a>)}</article>)}</div></section>;
}

function LabSection({ content }: { content: SiteContent }) {
  return (
    <section className="lab-section section-wrap" id="lab" aria-labelledby="lab-title">
      <div className="lab-heading" data-reveal><span className="section-index">ENGINEERING LAB</span><h2 id="lab-title">{content.lab_heading}</h2><p>{content.lab_intro}</p></div>
      <div className="lab-layout">
        <div className="lab-activities">
          {content.lab_activities.map((activity, index) => <article className="lab-activity" key={activity.title} data-reveal><span className="lab-activity-index">0{index + 1}</span><div><h3>{activity.title}</h3><p>{activity.description}</p>{activity.media_urls?.length ? <div className="lab-media-grid">{activity.media_urls.slice(0, 3).map((url) => /\.(?:png|jpe?g|webp|avif)(?:\?|$)/i.test(url) ? <a key={url} href={url} target="_blank" rel="noreferrer"><Image src={url} alt={`${activity.title} attachment`} width={360} height={220} unoptimized /></a> : <a key={url} className="lab-attachment-link" href={url} target="_blank" rel="noreferrer">Open lab attachment <ArrowUpRight size={13} /></a>)}</div> : null}</div></article>)}
        </div>
        <aside className="lab-focus" data-reveal><span className="section-index">CURRENT AREAS OF EXPLORATION</span><ul>{content.lab_focus.map((item) => <li key={item}>{item}</li>)}</ul><p>{content.lab_note}</p><strong>{content.lab_emphasis}</strong></aside>
      </div>
    </section>
  );
}

function DocumentsSection({ entries }: { entries: PortfolioEntry[] }) {
  const documents = entries.filter((entry) => entry.kind === "document");
  if (!documents.length) return null;
  return <section className="articles-section section-wrap" id="documents" aria-labelledby="documents-title"><div className="details-heading details-heading--inline" data-reveal><span className="section-index">PUBLIC RESOURCES</span><h2 id="documents-title">CV & documents.</h2></div><div className="articles-list">{documents.map((entry) => { const url = String(entry.metadata.external_url ?? entry.media_urls[0] ?? ""); return url ? <a className="article-row" href={url} target="_blank" rel="noreferrer" key={entry.id} data-analytics={/cv|resume|résumé/i.test(String(entry.metadata.document_type ?? "")) ? "cv" : undefined} data-reveal><span className="article-year">{String(entry.metadata.document_type ?? "FILE")}</span><span className="article-copy"><strong>{entry.title}</strong>{entry.summary && <small>{entry.summary}</small>}</span><ArrowUpRight size={18} /></a> : null; })}</div></section>;
}

function TestimonialsSection({ entries }: { entries: SiteContent["testimonials"] }) {
  if (!entries.length) return null;
  return (
    <section className="testimonials-section section-wrap" id="testimonials" aria-labelledby="testimonials-title">
      <div className="details-heading" data-reveal><span className="section-index">KIND WORDS</span><h2 id="testimonials-title">Good work is <em>shared work.</em></h2></div>
      <div className="testimonials-grid">{entries.map((entry, index) => <blockquote className="testimonial-card" key={`${entry.author}-${index}`} data-reveal><span className="quote-mark" aria-hidden="true">“</span><p>{entry.quote}</p><footer><strong>{entry.author}</strong>{entry.role && <span>{entry.role}</span>}</footer></blockquote>)}</div>
    </section>
  );
}

function ArticlesSection({ entries }: { entries: SiteContent["articles"] }) {
  if (!entries.length) return null;
  return (
    <section className="articles-section section-wrap" id="writing" aria-labelledby="writing-title">
      <div className="details-heading details-heading--inline" data-reveal><span className="section-index">NOTES & WRITING</span><h2 id="writing-title">Ideas worth <em>sharing.</em></h2></div>
      <div className="articles-list">{entries.map((entry, index) => {
        const safeUrl = /^https?:\/\//i.test(entry.url) ? entry.url : "";
        const content = <><span className="article-year">{entry.year || "NOTE"}</span><span className="article-copy"><strong>{entry.title}</strong>{entry.summary && <small>{entry.summary}</small>}</span><ArrowUpRight size={18} /></>;
        return safeUrl ? <a className="article-row" key={`${entry.title}-${index}`} href={safeUrl} target="_blank" rel="noreferrer" data-reveal>{content}</a> : entry.url.startsWith("/") ? <a className="article-row" key={`${entry.title}-${index}`} href={entry.url} data-reveal>{content}</a> : <div className="article-row" key={`${entry.title}-${index}`} data-reveal>{content}</div>;
      })}</div>
    </section>
  );
}

export default async function Home() {
  const { content, projects, entries, configured, published } = await getPortfolio();
  if (configured && !published) {
    return <main className="coming-soon" data-theme={content.theme_accent || "orange"}><Asterisk size={42} strokeWidth={1} /><p className="eyebrow">A LITTLE WORK IN PROGRESS</p><h1>Good things<br /><em>take shape.</em></h1><p>I’m putting a few thoughtful touches in place. Do say hello in the meantime.</p><a className="button button--white" href={`mailto:${content.email}`}>Write me a note <ArrowUpRight size={15} /></a><small>Daniel Joseph · Engineer</small></main>;
  }
  return (
    <main className="portfolio-page" data-theme={content.theme_accent || "orange"} id="top">
      <PortfolioAnalytics />
      <div className="top-frame">
        <Navbar brand="Mechanizo" visibleSections={{ skills: content.skills.length > 0, experience: content.experience.length > 0 || Boolean(content.resume_url), education: content.education.length > 0, writing: content.articles.length > 0, achievements: content.achievements.length > 0, documents: entries.some((entry) => entry.kind === "document") && entries.some((entry) => entry.is_published) && published, testimonials: content.testimonials.length > 0 }} />
        <section className="hero-card" aria-labelledby="hero-title">
          <span className="hero-card-grain" aria-hidden="true" />
          <div className="hero-stage">
            <p className="hero-ghost-word" aria-hidden="true">ENGINEER</p>
            <div className="hero-person">
              <Image src={content.portrait_url || "/images/portrait-cutout.png"} alt="Portrait of Joseph" fill priority sizes="(max-width: 760px) 92vw, 58vw" unoptimized className="hero-person-image" />
            </div>
          </div>
          <div className="hero-copy">
            <div className="hero-intro"><span className="intro-greeting">Hey, I&apos;m <strong>{content.full_name.trim().split(/\s+/)[0] || content.brand}</strong>.</span><h1 id="hero-title">{content.hero_title.split("\n").map((line, i) => <span key={`${line}-${i}`}>{line}</span>)}</h1><p>{content.hero_description}</p><a href="#work" className="hero-scroll-link"><span>Get to know my work</span><span className="scroll-icon"><ArrowDown size={14} /></span></a></div>
            <div className="hero-aside" aria-label={`${content.hero_experience_value} ${content.hero_experience_unit} ${content.hero_experience_caption}`}>
              <span className="hero-aside-kicker">EXPERIENCE</span>
              <span className="hero-aside-experience"><strong>{content.hero_experience_value}</strong><small>{content.hero_experience_unit}</small></span>
              <p className="hero-aside-caption">{content.hero_experience_caption}</p>
            </div>
          </div>
        </section>
      </div>

      <section className="about-section section-wrap" id="about" aria-labelledby="about-title">
        <div className="about-top" data-reveal><div className="about-stamp"><Asterisk size={26} strokeWidth={1.1} /><span>ABOUT<br />ME</span></div><span className="section-index">THE ENGINEER BEHIND THE PROJECTS</span><span className="about-scribble" aria-hidden="true">✳</span></div>
        <div className="about-content" data-reveal><h2 id="about-title">{content.about_heading}</h2><div className="about-copy">{content.about_body.split("\n").filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}<div className="about-drives"><h3>{content.about_drives_heading}</h3><p>{content.about_drives}</p></div><p className="about-emphasis"><strong>{content.about_emphasis}</strong></p><ul className="focus-list">{content.focus_areas.slice(0, 5).map((focus, index) => <li key={`${focus}-${index}`}><span>0{index + 1}</span>{focus}</li>)}</ul></div></div>
        <span className="about-bottom-mark">BUILDING TECHNOLOGY · SOLVING PROBLEMS <ArrowDownRight size={14} /></span>
      </section>

      <ProjectSection projects={projects} content={content} />
      <SkillsSection content={content} />
      <ExperienceSection content={content} />
      <EducationSection entries={content.education} />
      <AchievementsSection entries={content.achievements} />
      <LabSection content={content} />
      <Suspense fallback={<GitHubDashboardSkeleton content={content} />}>
        <GitHubDashboard content={content} />
      </Suspense>
      <Services content={content} />
      <ArticlesSection entries={content.articles} />
      <DocumentsSection entries={entries} />
      <TestimonialsSection entries={content.testimonials} />

      <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
        <div className="contact-card" data-reveal><span className="contact-spark contact-spark--one"><Asterisk size={64} strokeWidth={0.8} /></span><span className="contact-spark contact-spark--two"><Asterisk size={25} strokeWidth={1} /></span>
          <div className="contact-card-top"><span className="section-index">03 <span>—</span> YOUR TURN</span><span className="contact-status"><i /> BUILD SOMETHING MEANINGFUL</span></div>
          <div className="contact-main">
            <div className="contact-copy-block"><p className="eyebrow contact-eyebrow">{content.location}</p><h2 id="contact-title">{content.contact_heading}</h2><p className="contact-copy">{content.contact_body}</p>
              <a className="contact-email-link" href={`mailto:${content.email}`}>{content.email}</a>
              <div className="contact-socials" aria-label="Social profiles">{content.social_links.filter((social) => /^https?:\/\//i.test(social.url)).map((social) => <a className="contact-social" key={`${social.label}-${social.url}`} href={social.url} target="_blank" rel="noreferrer" aria-label={`Open ${social.label} profile`}><SocialIcon label={social.label} className="social-brand-icon" /><span>{social.label}</span></a>)}</div>
            </div>
            {content.email && <ContactForm email={content.email} />}
          </div>
          <div className="contact-bottom"><span>{content.contact_closing}</span><span>LET&apos;S CONNECT & BUILD <Asterisk size={13} /></span></div>
        </div>
      </section>

      <footer className="site-footer"><a href="#top" className="footer-brand" aria-label="Back to top">{content.brand}<span>.</span><ArrowUpRight size={14} /></a><span className="footer-made">Engineering ideas into practical solutions.</span><div className="footer-socials">{content.social_links.filter((social) => /^https?:\/\//i.test(social.url)).map((social) => <a key={`${social.url}-${social.label}`} href={social.url} target="_blank" rel="noreferrer" aria-label={`Open ${social.label} profile`}><SocialIcon label={social.label} className="social-brand-icon" /></a>)}{content.email && <a href={`mailto:${content.email}`} aria-label="Email"><Arrow size={12} /></a>}</div><span className="footer-year">© {new Date().getFullYear()}</span></footer>
      <RevealObserver />
    </main>
  );
}
