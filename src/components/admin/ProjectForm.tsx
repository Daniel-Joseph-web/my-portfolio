"use client";

import { useState } from "react";
import Image from "next/image";
import { Aperture, ArrowUpRight, Check, ChevronDown, ExternalLink, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import type { PortfolioProject } from "@/types/portfolio";
import { deleteProject, saveProject } from "@/app/actions";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { ProjectGalleryUpload } from "@/components/admin/ProjectGalleryUpload";
import { SaveButton } from "@/components/admin/SaveButton";

const blankProject: PortfolioProject = {
  id: "", slug: "", title: "", subtitle: "", category: "Software engineering", description: "", problem_statement: "", solution: "", media_urls: [], year: "2026", tags: [], key_features: [], learning: "", project_url: null, repo_url: null, cover_image_url: null, accent: "#6957e8", is_featured: false, is_published: false, sort_order: 0,
};

function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return <label className={`cms-field ${className}`}><span className="cms-field-label">{label}{hint && <span className="cms-field-hint">{hint}</span>}</span>{children}</label>;
}

function ProjectEditor({ project, onCancel }: { project: PortfolioProject; onCancel: () => void }) {
  const [cover, setCover] = useState(project.cover_image_url ?? "");
  const [gallery, setGallery] = useState(project.media_urls ?? []);
  const editing = Boolean(project.id);
  const coverIsEmbedded = cover.startsWith("data:image/");
  const coverKb = Math.round((cover.length * 0.75) / 1024);
  return (
    <form action={saveProject} className="project-editor">
      <input type="hidden" name="id" value={project.id ?? ""} />
      <input type="hidden" name="media_urls" value={gallery.join("\n")} />
      <div className="editor-heading"><div><p className="eyebrow">{editing ? "EDIT PROJECT" : "A NEW ADDITION"}</p><h2>{editing ? project.title : "Tell us about the work"}</h2></div><button className="icon-button" type="button" aria-label="Close project editor" onClick={onCancel}><ChevronDown size={19} /></button></div>
      <div className="editor-fields">
        <Field label="Project name"><input name="title" defaultValue={project.title} maxLength={120} placeholder="e.g. Estate Vision" required /></Field>
        <Field label="URL name"><input name="slug" defaultValue={project.slug} maxLength={120} placeholder="estate-vision" required /></Field>
        <Field label="Short description"><input name="subtitle" defaultValue={project.subtitle} maxLength={180} placeholder="One clear line about this work" /></Field>
        <Field label="Category"><input name="category" defaultValue={project.category} maxLength={120} placeholder="e.g. Product · Engineering" /></Field>
        <Field label="Your project story"><textarea name="description" defaultValue={project.description} rows={4} maxLength={1800} placeholder="What does it do? What part did you build?" /></Field>
        <Field label="Problem statement"><textarea name="problem_statement" defaultValue={project.problem_statement ?? ""} rows={3} maxLength={2400} placeholder="What engineering problem was this project designed to address?" /></Field>
        <Field label="Solution"><textarea name="solution" defaultValue={project.solution ?? ""} rows={4} maxLength={2400} placeholder="How does the system address the problem?" /></Field>
        <div className="cms-fields-grid"><Field label="Year"><input name="year" defaultValue={project.year} maxLength={20} placeholder="2026" /></Field><Field label="Display order"><input name="sort_order" type="number" defaultValue={project.sort_order} min={-1000} max={1000} /></Field></div>
        <Field label="Tools & technologies" ><input name="tags" defaultValue={project.tags.join(", ")} maxLength={300} placeholder="TypeScript, Next.js, Supabase" /></Field>
        <Field label="Key features" hint="One per line"><textarea name="key_features" defaultValue={project.key_features.join("\n")} rows={5} maxLength={1600} placeholder="What does this project do?" /></Field>
        <Field label="Engineering focus / what I learned"><textarea name="learning" defaultValue={project.learning} rows={3} maxLength={1200} placeholder="Technical decisions, challenges, or learning" /></Field>
        <Field label="Live project link"><input type="url" name="project_url" defaultValue={project.project_url ?? ""} placeholder="https://…" /></Field>
        <Field label="Source code link"><input type="url" name="repo_url" defaultValue={project.repo_url ?? ""} placeholder="https://github.com/…" /></Field>
        <Field label="Cover image URL" hint="Paste an https link, paste a copied screenshot, or use Upload — pasted images are stored automatically on save."><input name="cover_image_url" value={cover} onChange={(event) => setCover(event.target.value)} placeholder="Upload an image or paste its URL" /></Field>
        {coverIsEmbedded && <p className="upload-status" role="status">{cover.length > 1_600_000 ? `Pasted image is about ${coverKb} KB — too large to paste. Use the Upload image button instead (up to 5 MB).` : `Pasted image (about ${coverKb} KB) will be stored in your media bucket when you save.`}</p>}
        <MediaUpload onUploaded={setCover} />
        <div className="cms-field"><span className="cms-field-label">Project gallery <span className="cms-field-hint">Upload multiple images for details.</span></span><ProjectGalleryUpload urls={gallery} onChange={setGallery} /></div>
        <Field label="Accent colour"><span className="colour-input"><input type="color" name="accent" defaultValue={project.accent || "#6957e8"} /><span>Used in the project artwork</span></span></Field>
        <div className="editor-options">
          <label><input type="checkbox" name="is_featured" defaultChecked={project.is_featured} /> <span>Featured</span></label>
          <label><input type="checkbox" name="is_published" defaultChecked={project.is_published} /> <span>Show on the public site</span></label>
        </div>
      </div>
      <div className="editor-footer"><button type="button" className="button button--light" onClick={onCancel}>Cancel</button><SaveButton label={editing ? "Save project" : "Add project"} /></div>
    </form>
  );
}

export function ProjectManager({ projects }: { projects: PortfolioProject[] }) {
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  return (
    <div className="project-manager">
      <div className="projects-toolbar"><div className="project-total"><span className="project-count-icon"><Aperture size={17} /></span><span><strong>{projects.length} project{projects.length === 1 ? "" : "s"}</strong><small>Each one tells a part of your story</small></span></div><button className="button button--primary" type="button" onClick={() => setEditing(blankProject)}><Plus size={16} /> Add a project</button></div>
      {editing && <ProjectEditor key={editing.id || "new-project"} project={editing} onCancel={() => setEditing(null)} />}
      {projects.length ? <div className="cms-project-list">{projects.map((project) => (
        <article className={`cms-project-item${project.is_published ? "" : " is-unpublished"}`} key={project.id}>
          <button className="cms-project-art" type="button" style={{ "--accent": project.accent } as React.CSSProperties} aria-label={`Edit ${project.title}`} onClick={() => setEditing(project)}>
            {project.cover_image_url ? <Image src={project.cover_image_url} alt="" fill sizes="142px" unoptimized /> : <><span className="mini-orbit" /><span className="mini-art-label">{project.title}</span><span className="mini-art-index">0{project.sort_order || 1}</span></>}
          </button>
          <div className="cms-project-copy"><div className="cms-project-topline"><p className="eyebrow">{project.category}</p><span className={`publish-indicator${project.is_published ? " is-live" : ""}`}><i />{project.is_published ? "LIVE" : "DRAFT"}</span></div><h3>{project.title}</h3><p className="cms-project-subtitle">{project.subtitle || project.description}</p><div className="cms-project-tags">{project.tags.slice(0, 4).map((tag) => <span key={tag}>{tag}</span>)}{project.repo_url && <a href={project.repo_url} target="_blank" rel="noreferrer"><ExternalLink size={12} /> Source</a>}</div></div>
          <div className="cms-project-actions"><button className="icon-button" type="button" aria-label={`Edit ${project.title}`} onClick={() => setEditing(project)}><ArrowUpRight size={17} /></button><form action={deleteProject} onSubmit={(event) => { if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) event.preventDefault(); }}><input type="hidden" name="id" value={project.id} /><button className="icon-button icon-button--danger" type="submit" aria-label={`Delete ${project.title}`}><Trash2 size={16} /></button></form></div>
        </article>
      ))}</div> : <div className="cms-empty"><ImageIcon size={30} /><h3>Start with one good story.</h3><p>Add your first project and let people see what you love to make.</p><button className="button button--primary" type="button" onClick={() => setEditing(blankProject)}><Plus size={16} /> Add your first project</button></div>}
      <p className="cms-privacy-note"><Check size={13} /> Private until you choose to publish. The public site only shows projects marked live.</p>
    </div>
  );
}
