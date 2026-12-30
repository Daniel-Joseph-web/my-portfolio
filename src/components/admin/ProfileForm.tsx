"use client";

import { useState } from "react";
import { Camera, Globe2, MapPin, UserRound } from "lucide-react";
import type { SiteContent } from "@/types/portfolio";
import { saveProfile } from "@/app/actions";
import { DocumentUpload } from "@/components/admin/DocumentUpload";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { SaveButton } from "@/components/admin/SaveButton";

function social(content: SiteContent, label: string) { return content.social_links.find((item) => item.label.toLowerCase() === label.toLowerCase())?.url ?? ""; }
function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) { return <label className="cms-field"><span className="cms-field-label">{label}{hint && <small className="cms-field-hint">{hint}</small>}</span>{children}</label>; }

export function ProfileForm({ content }: { content: SiteContent }) {
  const [portrait, setPortrait] = useState(content.portrait_url);
  const [resume, setResume] = useState(content.resume_url);
  return <form action={saveProfile} className="profile-form">
    <section className="cms-panel"><header className="cms-panel-head"><span><UserRound size={16} /> YOUR INTRODUCTION</span><p>The basics visitors see first.</p></header>
      <div className="cms-fields-grid"><Field label="Name"><input name="full_name" defaultValue={content.full_name} required maxLength={100} /></Field><Field label="Professional title"><input name="role" defaultValue={content.role} required maxLength={140} placeholder="Computer Engineering Student" /></Field></div>
      <Field label="Biography"><textarea name="about_body" defaultValue={content.about_body} rows={7} maxLength={5000} required /></Field>
      <div className="cms-fields-grid"><Field label="Location"><span className="profile-input-icon"><MapPin size={14} /><input name="location" defaultValue={content.location} maxLength={120} /></span></Field><Field label="Contact email"><input name="email" type="email" defaultValue={content.email} maxLength={254} /></Field></div>
      <div className="cms-fields-grid"><Field label="Availability status"><input name="availability" defaultValue={content.availability} maxLength={180} placeholder="Open to collaboration" /></Field><Field label="Portfolio headline / title"><input name="hero_title" defaultValue={content.hero_title} maxLength={180} /></Field></div>
    </section>
    <section className="cms-panel"><header className="cms-panel-head"><span><Camera size={16} /> PHOTO & DOCUMENTS</span><p>Public files are served from your Supabase media bucket.</p></header>
      <Field label="Profile photo URL" hint="Upload a photo, paste an https link, or paste a copied screenshot (stored on save)."><input type="text" name="portrait_url" value={portrait} onChange={(event) => setPortrait(event.target.value)} maxLength={1600000} placeholder="Upload a photo or paste its URL" /></Field><MediaUpload onUploaded={setPortrait} />
      <Field label="CV / résumé URL"><input type="url" name="resume_url" value={resume} onChange={(event) => setResume(event.target.value)} maxLength={2048} placeholder="Upload a PDF or paste a secure URL" /></Field><DocumentUpload onUploaded={setResume} />
    </section>
    <section className="cms-panel"><header className="cms-panel-head"><span><Globe2 size={16} /> SOCIAL PROFILES</span><p>Leave a field blank to hide that profile.</p></header>
      <div className="cms-fields-grid"><Field label="GitHub"><input type="url" name="github" defaultValue={social(content,"GitHub")} placeholder="https://github.com/…" /></Field><Field label="LinkedIn"><input type="url" name="linkedin" defaultValue={social(content,"LinkedIn")} placeholder="https://linkedin.com/in/…" /></Field><Field label="X"><input type="url" name="x" defaultValue={social(content,"X")} placeholder="https://x.com/…" /></Field><Field label="YouTube"><input type="url" name="youtube" defaultValue={social(content,"YouTube")} placeholder="https://youtube.com/@…" /></Field></div>
    </section>
    <div className="cms-form-footer"><p>Saving makes these profile changes live on the portfolio.</p><SaveButton label="Save profile" /></div>
  </form>;
}
