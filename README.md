# Daniel Joseph — Engineer

A TypeScript portfolio and owner-managed CMS, built with Next.js 16, Supabase Auth/Postgres/Storage, and deployed on Vercel.

## Getting started

```bash
npm ci
cp .env.example .env.local
# Set the project URL, publishable key, and authorized owner email.
npm run dev
```

The public home page uses read-only, published portfolio content. Without Supabase credentials it renders clearly marked local defaults; admin access and uploads require a configured project.

## Supabase

Create a fresh Supabase project, then apply the migration in `supabase/migrations/` using the Supabase CLI (`supabase db push`) or the SQL editor. The migration creates the editable portfolio settings and projects, the public media bucket, and row-level-security rules. Public visitors can read published data only. The CMS owner address is allowlisted both in the database and in server actions.

The initial projects are linked to the owner's GitHub repositories. Replace their copy and images in the CMS with final case studies before announcing them.

## CMS

Visit `/admin`. The first-run setup accepts only the authorized owner's email and creates a Supabase Auth account; confirm the email from the message Supabase sends, then sign in. The application never uses a service-role key.

Edit site copy at `/admin/settings`, manage and publish projects at `/admin/projects`, and upload public images directly to Supabase Storage. Authenticated mutations are checked again by PostgreSQL RLS.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

See `.env.example` for the small set of public/client and server configuration values. Never commit `.env.local` or a Supabase secret/service-role key.
