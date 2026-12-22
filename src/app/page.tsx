import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, ArrowDownRight, ArrowUpRight, ArrowUpRight as Arrow, Asterisk, BrainCircuit, Code2, Cpu, Globe2, Sparkles } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { ProjectCard } from "@/components/site/ProjectCard";
import { RevealObserver } from "@/components/site/RevealObserver";
import { defaultContent } from "@/lib/defaults";
import { getPortfolio } from "@/lib/portfolio";
import type { PortfolioProject, SiteContent } from "@/types/portfolio";

const focusIcons = [Code2, Cpu, BrainCircuit, Globe2];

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

function ProjectSection({ projects }: { projects: PortfolioProject[] }) {
  const featured = projects.filter((project) => project.is_featured);
  const cards = (featured.length ? featured : projects).slice(0, 3);
  return (
    <section className="work-section section-wrap" id="work" aria-labelledby="work-title">
      <div className="section-heading" data-reveal>
        <div><span className="section-index">01 <span>—</span> A FEW GOOD THINGS</span><h2 id="work-title">Made with <em>meaning.</em></h2></div>
        <p>Interesting problems, good people, and the satisfaction of making something that actually helps.</p>
      </div>
      <div className="projects-grid">
        {cards.map((project, index) => <div key={project.id} data-reveal style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}><ProjectCard project={project} index={index} /></div>)}
      </div>
      {!cards.length && <p className="work-note">A few new stories are taking shape. Come back soon.</p>}
    </section>
  );
}

function Services({ content }: { content: SiteContent }) {
  return (
    <section className="services-section section-wrap" id="services" aria-labelledby="services-title">
      <div className="services-intro" data-reveal><span className="section-index">02 <span>—</span> THE THINGS IN BETWEEN</span><h2 id="services-title">Good work comes from <em>good questions.</em></h2><p>I love the part where a big, tangled idea starts to become something real, clear, and genuinely useful.</p><a href="#contact" className="text-link">Have a challenge? <ArrowUpRight size={16} /></a></div>
      <div className="services-list">
        {content.services.map((service, index) => <article className="service-item" key={`${service.title}-${index}`} data-reveal style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties}><span className="service-number">0{index + 1}</span><div><h3>{service.title}</h3><p>{service.description}</p></div><ArrowDownRight size={20} className="service-arrow" /></article>)}
      </div>
      <div className="services-decoration" aria-hidden="true"><Asterisk size={82} strokeWidth={0.7} /></div>
    </section>
  );
}

export default async function Home() {
  const { content, projects, configured, published } = await getPortfolio();
  if (configured && !published) {
    return <main className="coming-soon"><Asterisk size={42} strokeWidth={1} /><p className="eyebrow">A LITTLE WORK IN PROGRESS</p><h1>Good things<br /><em>take shape.</em></h1><p>I’m putting a few thoughtful touches in place. Do say hello in the meantime.</p><a className="button button--white" href={`mailto:${content.email}`}>Write me a note <ArrowUpRight size={15} /></a><small>Daniel Joseph · Engineer</small></main>;
  }
  return (
    <main className="portfolio-page" id="top">
      <div className="page-ambient page-ambient--one" aria-hidden="true" /><div className="page-ambient page-ambient--two" aria-hidden="true" />
      <div className="top-frame">
        <Navbar brand={content.brand} />
        <section className="hero-card" aria-labelledby="hero-title">
          <span className="hero-card-grain" aria-hidden="true" />
          <span className="hero-corner-note"><Sparkles size={14} /> A LITTLE DIFFERENT, BY DESIGN</span>
          <div className="hero-stage">
            <p className="hero-ghost-word" aria-hidden="true">{content.role.toUpperCase()}</p>
            <div className="hero-arch" aria-hidden="true"><span className="hero-arch-glow" /><span className="hero-arch-ring" /></div>
            <div className="hero-person">
              <Image src={content.portrait_url || "/images/portrait-cutout.png"} alt="Portrait of Daniel Joseph" fill priority sizes="(max-width: 760px) 92vw, 58vw" unoptimized className="hero-person-image" />
            </div>
            <span className="hero-pill hero-pill--left"><Asterisk size={16} /> Thoughtfully made</span>
            <span className="hero-pill hero-pill--right">Good ideas. Good energy. <Sparkles size={15} /></span>
            <span className="hero-stage-caption"><span className="caption-dot" /> OPEN TO WHAT’S NEXT</span>
          </div>
          <div className="hero-copy">
            <div className="hero-intro"><span className="intro-greeting">HELLO, I’M DANIEL <Asterisk size={12} /></span><h1 id="hero-title">{content.hero_title.split("\n").map((line, i) => <span key={`${line}-${i}`}>{line}</span>)}</h1><p>{content.hero_description}</p><a href="#work" className="hero-scroll-link"><span>Get to know my work</span><span className="scroll-icon"><ArrowDown size={14} /></span></a></div>
            <div className="hero-aside" aria-label={`${content.full_name}, ${content.role}, based in ${content.location}`}>
              <div className="hero-aside-profile"><Asterisk className="hero-aside-avatar" size={38} strokeWidth={1.8} /><span><strong>{content.full_name}</strong><small>{content.role}</small></span></div>
              <span className="hero-aside-divider" aria-hidden="true" />
              <div className="hero-aside-location"><small>BASED IN</small><strong>{content.location}</strong></div>
            </div>
          </div>
          <span className="hero-sticker" aria-hidden="true"><span>MADE OF<br />CURIOSITY</span><Asterisk size={21} /></span>
        </section>
        <div className="below-hero-ribbon" aria-label="Areas of focus">
          {content.focus_areas.slice(0, 4).map((focus, index) => {
            const FocusIcon = focusIcons[index % focusIcons.length];
            return <span className="ribbon-focus" key={`${focus}-${index}`}><FocusIcon size={19} strokeWidth={1.8} /><span>{focus}</span></span>;
          })}
          <span className="ribbon-wiggle" aria-hidden="true">✳</span>
        </div>
      </div>

      <section className="about-section section-wrap" id="about" aria-labelledby="about-title">
        <div className="about-top" data-reveal><div className="about-stamp"><Asterisk size={26} strokeWidth={1.1} /><span>ABOUT<br />THE MAKER</span></div><span className="section-index">A PERSON BEFORE A PORTFOLIO</span><span className="about-scribble" aria-hidden="true">✳</span></div>
        <div className="about-content" data-reveal><h2 id="about-title">{content.about_heading}</h2><div className="about-copy">{content.about_body.split("\n").filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}<ul className="focus-list">{content.focus_areas.slice(0, 4).map((focus, index) => <li key={`${focus}-${index}`}><span>0{index + 1}</span>{focus}</li>)}</ul></div></div>
        <span className="about-bottom-mark">SOMEWHERE BETWEEN THE IDEA AND THE DETAIL <ArrowDownRight size={14} /></span>
      </section>

      <ProjectSection projects={projects} />
      <Services content={content} />

      <section className="contact-section section-wrap" id="contact" aria-labelledby="contact-title">
        <div className="contact-card" data-reveal><span className="contact-spark contact-spark--one"><Asterisk size={64} strokeWidth={0.8} /></span><span className="contact-spark contact-spark--two"><Asterisk size={25} strokeWidth={1} /></span>
          <div className="contact-card-top"><span className="section-index">03 <span>—</span> YOUR TURN</span><span className="contact-status"><i /> GOOD THINGS START WITH A NOTE</span></div>
          <div className="contact-main"><div><p className="eyebrow contact-eyebrow">{content.location} · ALWAYS HAPPY TO CHAT</p><h2 id="contact-title">{content.contact_heading}</h2><p className="contact-copy">{content.contact_body}</p></div><a className="contact-email" href={`mailto:${content.email}`} aria-label={`Email ${content.full_name}`}><span>Tell me what’s on your mind</span><span className="contact-arrow"><ArrowUpRight size={23} /></span></a></div>
          <div className="contact-bottom"><span>NO PITCH DECK NEEDED. JUST SAY HELLO.</span><span>THOUGHTFUL THINGS, TOGETHER <Asterisk size={13} /></span></div>
        </div>
      </section>

      <footer className="site-footer"><a href="#top" className="footer-brand" aria-label="Back to top">{content.brand}<span>.</span><ArrowUpRight size={14} /></a><span className="footer-made">Made with patience, and probably too much coffee.</span><div className="footer-socials">{content.social_links.map((social, index) => <a key={`${social.url}-${index}`} href={social.url} target="_blank" rel="noreferrer">{social.label}<Arrow size={12} /></a>)}{content.email && <a href={`mailto:${content.email}`}>Email<Arrow size={12} /></a>}</div><span className="footer-year">© {new Date().getFullYear()}</span></footer>
      <RevealObserver />
    </main>
  );
}
