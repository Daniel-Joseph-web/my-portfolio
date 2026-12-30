"use client";

import { useState } from "react";
import Link from "next/link";
import type { SiteContent } from "@/types/portfolio";
import { saveSiteSettings } from "@/app/actions";
import { MediaUpload } from "@/components/admin/MediaUpload";
import { SaveButton } from "@/components/admin/SaveButton";

const lines = (items: string[]) => items.join("\n");
const cards = (items: { title: string; description: string }[]) => items.map(({ title, description }) => `${title} | ${description}`).join("\n");
const socials = (items: { label: string; url: string }[]) => items.map(({ label, url }) => `${label} | ${url}`).join("\n");
const educationEntries = (items: SiteContent["education"]) => items.map(({ qualification, institution, period, details }) => `${qualification} | ${institution} | ${period} | ${details}`).join("\n");
const testimonials = (items: SiteContent["testimonials"]) => items.map(({ quote, author, role }) => `${quote} | ${author} | ${role}`).join("\n");

const accentPalettes = [
  { value: "orange", label: "Mechanizo orange", color: "#FF7900", note: "Current brand accent" },
  { value: "violet", label: "Violet", color: "#8173FF", note: "Bright and expressive" },
  { value: "blue", label: "Electric blue", color: "#3197FF", note: "Technical and crisp" },
  { value: "teal", label: "Teal", color: "#13B89B", note: "Fresh and balanced" },
  { value: "rose", label: "Rose", color: "#EA5378", note: "Warm and vivid" },
] as const;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <label className="cms-field"><span className="cms-field-label">{label}{hint && <span className="cms-field-hint">{hint}</span>}</span>{children}</label>;
}

function PanelHeading({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return <div className="cms-panel-head"><span className="cms-step">{number}</span><div><h2>{title}</h2><p>{children}</p></div></div>;
}

export function SettingsForm({ content }: { content: SiteContent }) {
  const [portrait, setPortrait] = useState(content.portrait_url);
  return (
    <form action={saveSiteSettings} className="cms-form">
      <section className="cms-panel">
        <PanelHeading number="01" title="Your introduction">Say hello and make your current focus clear.</PanelHeading>
        <div className="cms-fields-grid"><Field label="Name on the site"><input name="brand" defaultValue={content.brand} maxLength={100} required /></Field><Field label="Your role"><input name="role" defaultValue={content.role} maxLength={100} required /></Field></div>
        <Field label="Eyebrow"><input name="hero_eyebrow" defaultValue={content.hero_eyebrow} maxLength={100} /></Field>
        <Field label="Hero headline" hint="A line break makes a new line"><textarea name="hero_title" defaultValue={content.hero_title} rows={3} maxLength={180} required /></Field>
        <Field label="One-line introduction"><textarea name="hero_description" defaultValue={content.hero_description} rows={2} maxLength={260} /></Field>
        <div className="cms-fields-grid"><Field label="Experience figure"><input name="hero_experience_value" defaultValue={content.hero_experience_value} maxLength={20} required /></Field><Field label="Figure unit"><input name="hero_experience_unit" defaultValue={content.hero_experience_unit} maxLength={24} required /></Field></div>
        <Field label="Experience caption"><input name="hero_experience_caption" defaultValue={content.hero_experience_caption} maxLength={100} required /></Field>
        <Field label="Availability"><input name="availability" defaultValue={content.availability} maxLength={140} /></Field>
        <Field label="Portrait URL" hint="Upload a photo, paste an https link, or paste a copied screenshot (stored on save)."><input name="portrait_url" value={portrait} onChange={(event) => setPortrait(event.target.value)} maxLength={1600000} /></Field>
        <MediaUpload onUploaded={setPortrait} />
      </section>

      <section className="cms-panel">
        <PanelHeading number="02" title="About me">Your story, motivation and engineering point of view.</PanelHeading>
        <Field label="Section headline"><input name="about_heading" defaultValue={content.about_heading} maxLength={140} /></Field>
        <Field label="Your story" hint="Separate paragraphs with a blank line"><textarea name="about_body" defaultValue={content.about_body} rows={8} maxLength={5000} /></Field>
        <div className="cms-fields-grid"><Field label="Motivation subheading"><input name="about_drives_heading" defaultValue={content.about_drives_heading} maxLength={100} /></Field><Field label="Bold closing line"><input name="about_emphasis" defaultValue={content.about_emphasis} maxLength={260} /></Field></div>
        <Field label="What drives you"><textarea name="about_drives" defaultValue={content.about_drives} rows={3} maxLength={1000} /></Field>
        <Field label="Focus areas" hint="One per line"><textarea name="focus_areas" defaultValue={lines(content.focus_areas)} rows={5} maxLength={1200} /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="03" title="Projects introduction & philosophy">Copy above and below your project cards.</PanelHeading>
        <Field label="Projects headline"><input name="projects_heading" defaultValue={content.projects_heading} maxLength={160} /></Field>
        <Field label="Projects introduction"><textarea name="projects_intro" defaultValue={content.projects_intro} rows={3} maxLength={1000} /></Field>
        <Field label="Project philosophy heading"><input name="project_philosophy_heading" defaultValue={content.project_philosophy_heading} maxLength={100} /></Field>
        <Field label="Project philosophy"><textarea name="project_philosophy" defaultValue={content.project_philosophy} rows={3} maxLength={1000} /></Field>
        <Field label="Repository call to action"><input name="project_philosophy_link" defaultValue={content.project_philosophy_link} maxLength={200} /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="04" title="Skills & technologies">Manage the multi-column skill groups shown on the site.</PanelHeading>
        <Field label="Skills headline"><input name="skills_heading" defaultValue={content.skills_heading} maxLength={140} /></Field>
        <Field label="Skills introduction"><textarea name="skills_intro" defaultValue={content.skills_intro} rows={3} maxLength={1000} /></Field>
        <p className="cms-section-link-note">Manage individual skill groups and their technologies in <Link href="/admin/skills">Skills & Technologies <span aria-hidden="true">↗</span></Link>.</p>
        <div className="cms-fields-grid"><Field label="Approach subheading"><input name="skills_approach_heading" defaultValue={content.skills_approach_heading} maxLength={100} /></Field><Field label="Approach text"><textarea name="skills_approach" defaultValue={content.skills_approach} rows={3} maxLength={1200} /></Field></div>
      </section>

      <section className="cms-panel">
        <PanelHeading number="05" title="Experience & education">Add real roles and qualifications; one record per line.</PanelHeading>
        <Field label="Experience headline"><input name="experience_heading" defaultValue={content.experience_heading} maxLength={140} /></Field>
        <Field label="Experience introduction"><textarea name="experience_intro" defaultValue={content.experience_intro} rows={3} maxLength={1200} /></Field>
        <p className="cms-section-link-note">Add and edit roles from <Link href="/admin/experience">Experience management <span aria-hidden="true">↗</span></Link>.</p>
        <Field label="Education & certifications" hint="Qualification | Institution | Period | Details"><textarea name="education" defaultValue={educationEntries(content.education)} rows={4} maxLength={3000} /></Field>
        <div className="cms-fields-grid"><Field label="Looking-for heading"><input name="experience_looking_for_heading" defaultValue={content.experience_looking_for_heading} maxLength={100} /></Field><Field label="Looking-for note"><textarea name="experience_looking_for" defaultValue={content.experience_looking_for} rows={3} maxLength={1200} /></Field></div>
        <Field label="Résumé / CV link" hint="Optional public https link"><input type="url" name="resume_url" defaultValue={content.resume_url} maxLength={2048} placeholder="https://…" /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="06" title="Engineering lab">Your hands-on workspace, experiments and focus areas.</PanelHeading>
        <Field label="Lab headline"><input name="lab_heading" defaultValue={content.lab_heading} maxLength={160} /></Field>
        <Field label="Lab introduction"><textarea name="lab_intro" defaultValue={content.lab_intro} rows={3} maxLength={1200} /></Field>
        <p className="cms-section-link-note">Manage experiments, test results and attachments in <Link href="/admin/lab">Engineering Lab <span aria-hidden="true">↗</span></Link>.</p>
        <Field label="Current areas of exploration" hint="One per line"><textarea name="lab_focus" defaultValue={lines(content.lab_focus)} rows={6} maxLength={1500} /></Field>
        <Field label="Lab notes"><textarea name="lab_note" defaultValue={content.lab_note} rows={3} maxLength={1200} /></Field>
        <Field label="Closing line"><input name="lab_emphasis" defaultValue={content.lab_emphasis} maxLength={240} /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="07" title="Areas of collaboration">These appear as the capabilities list on the public page.</PanelHeading>
        <Field label="Section headline"><input name="services_heading" defaultValue={content.services_heading} maxLength={140} /></Field>
        <Field label="Section introduction"><textarea name="services_intro" defaultValue={content.services_intro} rows={2} maxLength={800} /></Field>
        <Field label="Collaboration areas" hint="One per line: Title | Short description"><textarea name="services" defaultValue={cards(content.services)} rows={7} maxLength={3000} /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="08" title="Testimonials & writing">Only populated entries appear publicly; use approved quotes and real links.</PanelHeading>
        <Field label="Testimonials" hint="Quote | Name | Role/company"><textarea name="testimonials" defaultValue={testimonials(content.testimonials)} rows={4} maxLength={3000} /></Field>
        <p className="cms-section-link-note">Manage technical writing from <Link href="/admin/articles">Articles <span aria-hidden="true">↗</span></Link>.</p>
      </section>

      <section className="cms-panel">
        <PanelHeading number="09" title="Contact">Let people know what you are open to and how to reach you.</PanelHeading>
        <div className="cms-fields-grid"><Field label="Email"><input type="email" name="email" defaultValue={content.email} maxLength={254} /><FieldHint>Used by the contact form.</FieldHint></Field><Field label="Location"><input name="location" defaultValue={content.location} maxLength={120} /></Field></div>
        <Field label="Contact headline"><input name="contact_heading" defaultValue={content.contact_heading} maxLength={140} /></Field>
        <Field label="Contact note"><textarea name="contact_body" defaultValue={content.contact_body} rows={4} maxLength={1200} /></Field>
        <Field label="Closing statement"><textarea name="contact_closing" defaultValue={content.contact_closing} rows={2} maxLength={400} /></Field>
        <Field label="Social links" hint="One per line: Platform | Full URL. Replace placeholder URLs; blank links stay hidden."><textarea name="social_links" defaultValue={socials(content.social_links)} rows={5} maxLength={2000} /></Field>
      </section>

      <section className="cms-panel">
        <PanelHeading number="10" title="Global accent colour">Choose one palette for highlights across the public portfolio.</PanelHeading>
        <fieldset className="theme-palette-fieldset">
          <legend className="cms-field-label">Portfolio accent</legend>
          <div className="theme-palette-grid">{accentPalettes.map((palette) => <label className={`theme-palette-option${content.theme_accent === palette.value ? " is-selected" : ""}`} key={palette.value}>
            <input className="theme-palette-radio" type="radio" name="theme_accent" value={palette.value} defaultChecked={content.theme_accent === palette.value} />
            <span className="theme-palette-swatch" style={{ "--palette-color": palette.color } as React.CSSProperties} aria-hidden="true" />
            <span className="theme-palette-copy"><strong>{palette.label}</strong><small>{palette.note}</small></span>
          </label>)}</div>
          <p className="theme-palette-help">This updates accent highlights, links, buttons and glow details site-wide. Dark surfaces and text contrast stay consistent.</p>
        </fieldset>
      </section>

      <section className="cms-panel">
        <PanelHeading number="11" title="Browser & search">A clear title and description help search engines describe your site.</PanelHeading>
        <Field label="Browser title"><input name="site_title" defaultValue={content.site_title} maxLength={140} /></Field>
        <Field label="Short description"><textarea name="site_description" defaultValue={content.site_description} rows={2} maxLength={260} /></Field>
      </section>

      <div className="cms-form-footer"><p>Your portfolio updates as soon as you save.</p><SaveButton /></div>
    </form>
  );
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <span className="cms-field-hint">{children}</span>;
}
