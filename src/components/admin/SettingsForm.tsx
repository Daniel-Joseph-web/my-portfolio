"use client";

import { useState } from "react";
import type { SiteContent } from "@/types/portfolio";
import { saveSiteSettings } from "@/app/actions";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { SaveButton } from "@/components/admin/SaveButton";

const lines = (items: string[]) => items.join("\n");
const cards = (items: { title: string; description: string }[]) => items.map(({ title, description }) => `${title} | ${description}`).join("\n");
const socials = (items: { label: string; url: string }[]) => items.map(({ label, url }) => `${label} | ${url}`).join("\n");
const skillGroups = (items: SiteContent["skills"]) => items.map(({ title, items: skills }) => `${title} | ${skills.join(", ")}`).join("\n");
const experienceEntries = (items: SiteContent["experience"]) => items.map(({ period, role, organization, summary }) => `${period} | ${role} | ${organization} | ${summary}`).join("\n");
const educationEntries = (items: SiteContent["education"]) => items.map(({ qualification, institution, period, details }) => `${qualification} | ${institution} | ${period} | ${details}`).join("\n");
const testimonials = (items: SiteContent["testimonials"]) => items.map(({ quote, author, role }) => `${quote} | ${author} | ${role}`).join("\n");
const articles = (items: SiteContent["articles"]) => items.map(({ title, summary, url, year }) => `${title} | ${summary} | ${url} | ${year}`).join("\n");

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="cms-field"><span className="cms-field-label">{label}{hint && <span className="cms-field-hint">{hint}</span>}</span>{children}</label>;
}

export function SettingsForm({ content }: { content: SiteContent }) {
  const [portrait, setPortrait] = useState(content.portrait_url);
  return (
    <form action={saveSiteSettings} className="cms-form">
      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">01</span><div><h2>Your introduction</h2><p>Say hello. Give visitors a feel for how you think and what you build.</p></div></div>
        <div className="cms-fields-grid">
          <Field label="Name on the site"><input name="brand" defaultValue={content.brand} maxLength={100} required /></Field>
          <Field label="Your role"><input name="role" defaultValue={content.role} maxLength={100} required /></Field>
        </div>
        <Field label="Eyebrow" hint="Short line above your headline"><input name="hero_eyebrow" defaultValue={content.hero_eyebrow} maxLength={100} /></Field>
        <Field label="Hero headline" hint="A line break makes a new line"><textarea name="hero_title" defaultValue={content.hero_title} rows={2} maxLength={180} required /></Field>
        <Field label="One-line introduction"><textarea name="hero_description" defaultValue={content.hero_description} rows={2} maxLength={260} /></Field>
        <Field label="Small line beneath the portrait"><input name="availability" defaultValue={content.availability} maxLength={100} /></Field>
        <Field label="Portrait URL"><input name="portrait_url" value={portrait} onChange={(event) => setPortrait(event.target.value)} maxLength={2048} /></Field>
        <MediaUpload onUploaded={setPortrait} />
      </section>

      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">02</span><div><h2>A little about you</h2><p>The human side. Add a few details that do not fit on a project card.</p></div></div>
        <Field label="Section headline"><input name="about_heading" defaultValue={content.about_heading} maxLength={140} /></Field>
        <Field label="Your story" hint="Separate paragraphs with a blank line"><textarea name="about_body" defaultValue={content.about_body} rows={6} maxLength={5000} /></Field>
        <Field label="Things you focus on" hint="One per line"><textarea name="focus_areas" defaultValue={lines(content.focus_areas)} rows={4} maxLength={1200} /></Field>
        <Field label="Ways you can help" hint="One per line: Title | Short description"><textarea name="services" defaultValue={cards(content.services)} rows={4} maxLength={1600} /></Field>
      </section>

      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">03</span><div><h2>Skills & experience</h2><p>Use real skills and roles; one entry per line. These lists can be changed anytime.</p></div></div>
        <Field label="Skill groups" hint="Category | comma-separated skills"><textarea name="skills" defaultValue={skillGroups(content.skills)} rows={5} maxLength={2400} /></Field>
        <Field label="Experience" hint="Period | Role | Organization/context (optional) | Summary"><textarea name="experience" defaultValue={experienceEntries(content.experience)} rows={4} maxLength={3000} /></Field>
        <Field label="Résumé / CV link" hint="Optional; use a public https link"><input type="url" name="resume_url" defaultValue={content.resume_url} maxLength={2048} placeholder="https://…" /></Field>
      </section>

      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">04</span><div><h2>Education, testimonials & writing</h2><p>These sections stay off the public page until you add entries.</p></div></div>
        <Field label="Education & certifications" hint="Qualification | Institution | Period | Details"><textarea name="education" defaultValue={educationEntries(content.education)} rows={3} maxLength={2400} /></Field>
        <Field label="Testimonials" hint="Quote | Name | Role/company. Use approved quotes only."><textarea name="testimonials" defaultValue={testimonials(content.testimonials)} rows={3} maxLength={3000} /></Field>
        <Field label="Articles & notes" hint="Title | Summary | Public URL | Year"><textarea name="articles" defaultValue={articles(content.articles)} rows={3} maxLength={3000} /></Field>
      </section>

      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">05</span><div><h2>Say hello</h2><p>Make it easy for the right people to get in touch.</p></div></div>
        <div className="cms-fields-grid"><Field label="Email"><input type="email" name="email" defaultValue={content.email} maxLength={254} /></Field><Field label="Location"><input name="location" defaultValue={content.location} maxLength={100} /></Field></div>
        <Field label="Contact headline"><input name="contact_heading" defaultValue={content.contact_heading} maxLength={140} /></Field>
        <Field label="Contact note"><textarea name="contact_body" defaultValue={content.contact_body} rows={3} maxLength={1000} /></Field>
        <Field label="Social links" hint="One per line: Platform | Full link"><textarea name="social_links" defaultValue={socials(content.social_links)} rows={3} maxLength={1200} /></Field>
      </section>

      <section className="cms-panel">
        <div className="cms-panel-head"><span className="cms-step">06</span><div><h2>Browser & search</h2><p>A clear title and description help search engines describe your site.</p></div></div>
        <Field label="Browser title"><input name="site_title" defaultValue={content.site_title} maxLength={140} /></Field>
        <Field label="Short description"><textarea name="site_description" defaultValue={content.site_description} rows={2} maxLength={260} /></Field>
      </section>

      <div className="cms-form-footer"><p>Your portfolio updates as soon as you save.</p><SaveButton /></div>
    </form>
  );
}
