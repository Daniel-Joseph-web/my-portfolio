# Project notes

- Stack: Next.js 16 App Router, TypeScript, React, Supabase, local variable font.
- Read Next.js 16 docs bundled with `node_modules/next/dist/docs/` before changing framework APIs.
- Supabase migrations live in `supabase/migrations/`; public content has a published-only read policy. Do not remove or weaken `private.is_portfolio_admin()` checks.
- `/admin` is a private, email-allowlisted CMS. Keep authorization in both Server Actions and PostgreSQL RLS; hiding UI is not authorization.
- Never put service-role secrets in browser code, client components, public env vars, or committed files.
- The three project cards are sourced from the owner's GitHub repositories. Don't invent achievements, clients, metrics, or testimonials.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
