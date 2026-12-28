"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Aperture, ArrowUpRight, FilePlus2, ImagePlus, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import type { PortfolioEntry, PortfolioEntryKind } from "@/types/portfolio";
import { deleteEntry, saveEntry } from "@/app/actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getCurrentFirebaseUser } from "@/lib/firebase/client";
import { SaveButton } from "@/components/admin/SaveButton";

const settings: Record<PortfolioEntryKind, { title: string; description: string; create: string; fields: { key: string; label: string; hint?: string; area?: boolean; placeholder?: string }[]; media: boolean }> = {
  experience: { title: "Experience & contributions", description: "Keep the roles, projects and collaborations that shaped your engineering journey current.", create: "Add experience", media: false, fields: [{ key: "organization", label: "Organization / team" }, { key: "period", label: "Dates or period", placeholder: "e.g. 2024 — Present" }, { key: "location", label: "Location" }, { key: "responsibilities", label: "Responsibilities & outcomes", area: true }] },
  lab: { title: "Engineering Lab", description: "Organise real experiments, hardware, simulations, documentation and test results.", create: "Add experiment", media: true, fields: [{ key: "experiment_type", label: "Experiment type", placeholder: "Circuit · Hardware · Simulation · Test" }, { key: "test_results", label: "Test notes / results", area: true }, { key: "video_url", label: "Technical video URL", placeholder: "https://…" }] },
  skill_group: { title: "Skills & technologies", description: "Group the tools and engineering skills you actually use. The public site only shows published groups.", create: "Add skill group", media: false, fields: [{ key: "items_text", label: "Skills in this group", hint: "One per line or comma-separated", area: true, placeholder: "C++\nArduino\nCircuit testing" }] },
  article: { title: "Technical articles", description: "Write tutorials, engineering notes, project documentation or link an external article.", create: "Write article", media: false, fields: [{ key: "year", label: "Year" }, { key: "external_url", label: "External article URL (optional)", placeholder: "https://…" }] },
  achievement: { title: "Achievements & credentials", description: "Add verified certificates, awards and competition results with supporting files.", create: "Add achievement", media: true, fields: [{ key: "issuer", label: "Issuing organisation" }, { key: "date", label: "Date earned" }, { key: "credential_url", label: "Credential verification URL", placeholder: "https://…" }] },
  document: { title: "CV & documents", description: "Store and publish your résumé, technical documentation and other shareable files.", create: "Add document", media: true, fields: [{ key: "document_type", label: "Document type", placeholder: "CV · Datasheet · Report" }, { key: "external_url", label: "External URL (optional)", placeholder: "https://…" }] },
};

function blankEntry(kind: PortfolioEntryKind): PortfolioEntry {
  return { id: "", kind, slug: "", title: "", summary: "", body: "", metadata: {}, media_urls: [], is_published: false, sort_order: 0 };
}

function EntryEditor({ kind, initial, onClose }: { kind: PortfolioEntryKind; initial: PortfolioEntry; onClose: () => void }) {
  const config = settings[kind];
  const [media, setMedia] = useState(initial.media_urls ?? []);
  const [uploadState, setUploadState] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    const permitted = ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf", "text/plain", "text/markdown", "text/csv", "application/json", "video/mp4", "video/webm"];
    const invalid = files.find((file) => !permitted.includes(file.type) || file.size > 50 * 1024 * 1024);
    if (invalid) { setUploadState("Use JPG, PNG, WebP, PDF, text, CSV, JSON, MP4 or WebM files up to 50 MB each."); return; }
    setUploading(true); setUploadState("");
    try {
      const supabase = createSupabaseBrowserClient();
      const user = await getCurrentFirebaseUser();
      if (!user) throw new Error("Sign in again before uploading.");
      const links: string[] = [];
      for (const file of files) {
        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
        const path = `${user.uid}/${kind}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("portfolio-media").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
        if (error) throw error;
        links.push(supabase.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl);
      }
      setMedia((existing) => [...existing, ...links]);
      setUploadState(`${links.length} file${links.length === 1 ? "" : "s"} uploaded. Save to attach them.`);
    } catch (error) {
      setUploadState(error instanceof Error ? error.message : "Upload failed. Try again.");
    } finally { setUploading(false); }
  }

  return <form action={saveEntry} className="entry-editor">
    <input type="hidden" name="id" value={initial.id} /><input type="hidden" name="kind" value={kind} />
    <div className="editor-heading"><div><p className="eyebrow">{initial.id ? "EDIT ENTRY" : "NEW ENTRY"}</p><h2>{initial.id ? initial.title : config.create}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close editor"><X size={17} /></button></div>
    <div className="entry-fields">
      <label className="cms-field"><span className="cms-field-label">Title</span><input name="title" defaultValue={initial.title} required maxLength={180} placeholder="Give this entry a clear name" /></label>
      {kind === "article" && <label className="cms-field"><span className="cms-field-label">Page slug</span><input name="slug" defaultValue={initial.slug ?? ""} maxLength={150} placeholder="generated-from-title" /></label>}
      <label className="cms-field"><span className="cms-field-label">Short description</span><textarea name="summary" defaultValue={initial.summary} rows={3} maxLength={2400} placeholder="A concise summary for the portfolio" /></label>
      {(kind === "article" || kind === "document" || kind === "lab") && <label className="cms-field"><span className="cms-field-label">{kind === "article" ? "Article content (plain text / Markdown)" : kind === "lab" ? "Experiment notes & documentation" : "Description"}</span><textarea name="body" defaultValue={initial.body} rows={kind === "article" ? 12 : 6} maxLength={20000} placeholder="Write or paste the content here…" /></label>}
      <div className="entry-meta-fields">{config.fields.map((field) => <label className="cms-field" key={field.key}><span className="cms-field-label">{field.label}{field.hint && <small className="cms-field-hint">{field.hint}</small>}</span>{field.area ? <textarea name={`meta_${field.key}`} defaultValue={field.key === "items_text" && Array.isArray(initial.metadata.items) ? initial.metadata.items.join("\n") : String(initial.metadata[field.key] ?? "")} rows={field.key === "items_text" ? 5 : 4} maxLength={4000} placeholder={field.placeholder} /> : <input name={`meta_${field.key}`} defaultValue={String(initial.metadata[field.key] ?? "")} maxLength={2048} placeholder={field.placeholder} />}</label>)}</div>
      {config.media && <div className="cms-field"><span className="cms-field-label">Attachments <small className="cms-field-hint">Upload several assets; media is stored privately for editing and public when published.</small></span><input type="hidden" name="media_urls" value={media.join("\n")} /><input ref={fileRef} type="file" multiple className="visually-hidden" onChange={uploadFiles} accept="image/jpeg,image/png,image/webp,image/avif,application/pdf,text/plain,text/markdown,text/csv,application/json,video/mp4,video/webm" /><button className="button button--light" type="button" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <LoaderCircle className="spin" size={15} /> : <ImagePlus size={15} />}{uploading ? "Uploading…" : "Upload files"}</button><p className="upload-status" role="status">{uploadState}</p>{media.length > 0 && <ul className="entry-media-list">{media.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{url.split("/").pop()} <ArrowUpRight size={12} /></a><button type="button" aria-label="Remove attachment" onClick={() => setMedia((items) => items.filter((item) => item !== url))}><X size={13} /></button></li>)}</ul>}</div>}
      <div className="cms-fields-grid"><label className="cms-field"><span className="cms-field-label">Display order</span><input name="sort_order" type="number" defaultValue={initial.sort_order} min={-1000} max={1000} /></label><label className="entry-publish"><input type="checkbox" name="is_published" defaultChecked={initial.is_published} /><span><strong>Publish this entry</strong><small>Published entries appear on the public portfolio.</small></span></label></div>
    </div>
    <div className="editor-footer"><button type="button" className="button button--light" onClick={onClose}>Cancel</button><SaveButton label={initial.id ? "Save changes" : "Save entry"} /></div>
  </form>;
}

export function EntryManager({ kind, entries }: { kind: PortfolioEntryKind; entries: PortfolioEntry[] }) {
  const [editing, setEditing] = useState<PortfolioEntry | null>(null);
  const config = settings[kind];
  return <div className="entry-manager">
    <header className="entry-toolbar"><div><span className="entry-toolbar-icon"><Aperture size={18} /></span><span><strong>{entries.length} {entries.length === 1 ? "entry" : "entries"}</strong><small>{entries.filter((item) => item.is_published).length} published · {entries.filter((item) => !item.is_published).length} drafts</small></span></div><button className="button button--primary" type="button" onClick={() => setEditing(blankEntry(kind))}><Plus size={15} />{config.create}</button></header>
    <p className="entry-intro">{config.description}</p>
    {editing && <EntryEditor key={editing.id || `new-${kind}`} kind={kind} initial={editing} onClose={() => setEditing(null)} />}
    {entries.length ? <div className="entry-list">{entries.map((entry) => <article key={entry.id} className="entry-card">
      <div className="entry-card-main"><span className="entry-card-icon">{entry.media_urls?.length ? <FilePlus2 size={17} /> : <Aperture size={17} />}</span><div><div className="entry-card-kicker"><span className={`publish-indicator${entry.is_published ? " is-live" : ""}`}><i />{entry.is_published ? "PUBLISHED" : "DRAFT"}</span>{entry.updated_at && <small>Updated {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(entry.updated_at))}</small>}</div><h2>{entry.title}</h2>{entry.summary && <p>{entry.summary}</p>}{kind === "skill_group" && Array.isArray(entry.metadata.items) && <div className="entry-tags">{entry.metadata.items.map(String).slice(0, 8).map((item) => <span key={item}>{item}</span>)}</div>}{entry.media_urls?.length > 0 && <small className="entry-asset-count">{entry.media_urls.length} attached file{entry.media_urls.length === 1 ? "" : "s"}</small>}</div></div>
      <div className="entry-actions"><button type="button" className="icon-button" onClick={() => setEditing(entry)} aria-label={`Edit ${entry.title}`}><Pencil size={15} /></button><form action={deleteEntry} onSubmit={(event) => { if (!window.confirm(`Delete “${entry.title}”? This cannot be undone.`)) event.preventDefault(); }}><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="kind" value={kind} /><button className="icon-button icon-button--danger" type="submit" aria-label={`Delete ${entry.title}`}><Trash2 size={15} /></button></form></div>
    </article>)}</div> : <div className="cms-empty"><FilePlus2 size={28} /><h3>No {config.title.toLowerCase()} yet</h3><p>Add an entry when you have verified details ready to share.</p><button className="button button--primary" type="button" onClick={() => setEditing(blankEntry(kind))}><Plus size={15} />{config.create}</button></div>}
  </div>;
}
