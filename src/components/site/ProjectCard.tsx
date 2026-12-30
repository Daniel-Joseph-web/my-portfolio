import Image from "next/image";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { PortfolioProject } from "@/types/portfolio";

const abstractArt: Record<string, string> = {
  "estate-vision": "project-art--estate",
  "vera-pay": "project-art--vera",
  nifemi: "project-art--nifemi",
};

function ProjectArtwork({ project }: { project: PortfolioProject }) {
  return (
    <div className={`project-art ${abstractArt[project.slug] ?? "project-art--default"}`} style={{ "--accent": project.accent } as React.CSSProperties} aria-label={`${project.title} artwork`}>
      <span className="art-orbit art-orbit--one" aria-hidden="true" />
      <span className="art-orbit art-orbit--two" aria-hidden="true" />
      <span className={`art-window${project.cover_image_url ? " art-window--image" : ""}`}>
        <span className="art-window-top"><i /><i /><i /><span>PROJECT / {project.year || "01"}</span></span>
        {project.cover_image_url ? (
          <span className="art-window-body art-window-body--image">
            <Image src={project.cover_image_url} alt={`${project.title} project cover`} fill sizes="(max-width: 760px) 90vw, 40vw" unoptimized className="art-window-image" />
          </span>
        ) : (
          <span className="art-window-body">
            <span className="art-window-kicker">{project.category}</span>
            <span className="art-window-title">{project.title}<span>.</span></span>
            <span className="art-window-rule" />
            <span className="art-window-dot"><ArrowUpRight size={18} /></span>
          </span>
        )}
      </span>
      <span className="art-index">SELECTED&nbsp;—&nbsp;{String(project.sort_order).padStart(2, "0")}</span>
    </div>
  );
}

export function ProjectCard({ project, index, fallbackHref }: { project: PortfolioProject; index: number; fallbackHref: string }) {
  // The card's arrow points at the project's own repository when one exists,
  // then the live URL, and finally the owner's GitHub repositories page — never a dead end.
  const href = project.repo_url || project.project_url || fallbackHref;
  return (
    <article className={`project-card project-card--${index + 1}`}>
      <a className="project-art-link" href={href} target="_blank" rel="noreferrer" aria-label={`View ${project.title}`}>
        <ProjectArtwork project={project} />
        <span className="project-open" aria-hidden="true"><ArrowUpRight size={19} strokeWidth={1.7} /></span>
      </a>
      <div className="project-meta">
        <div>
          <p className="eyebrow project-category">{project.category}</p>
          <h3><a href={href} target="_blank" rel="noreferrer">{project.title}</a></h3>
          <p className="project-description">{project.description}</p>
          <ul className="tag-list" aria-label="Technologies">{project.tags.slice(0, 5).map((tag) => <li key={tag}>{tag}</li>)}</ul>
          {(project.key_features.length > 0 || project.learning || project.problem_statement || project.solution || project.media_urls?.length > 0) && <details className="project-details"><summary>Project details <ChevronDown size={15} /></summary>{project.problem_statement && <p><strong>Problem:</strong> {project.problem_statement}</p>}{project.solution && <p><strong>Solution:</strong> {project.solution}</p>}{project.key_features.length > 0 && <ul>{project.key_features.map((feature) => <li key={feature}>{feature}</li>)}</ul>}{project.learning && <p><strong>Engineering focus:</strong> {project.learning}</p>}{project.media_urls?.length > 0 && <div className="project-gallery">{project.media_urls.map((url) => <a href={url} target="_blank" rel="noreferrer" key={url}><Image src={url} alt={`${project.title} gallery image`} width={460} height={300} unoptimized /></a>)}</div>}</details>}
        </div>
        <span className="project-number" aria-hidden="true">0{index + 1}<ArrowUpRight size={15} /></span>
      </div>
    </article>
  );
}
