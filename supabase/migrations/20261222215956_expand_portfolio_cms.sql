create table if not exists public.portfolio_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('experience','lab','skill_group','article','achievement','document')),
  slug text unique,
  title text not null check (char_length(title) between 1 and 180),
  summary text not null default '' check (char_length(summary) <= 2400),
  body text not null default '' check (char_length(body) <= 20000),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  media_urls text[] not null default '{}',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists portfolio_entries_published_idx on public.portfolio_entries (kind, is_published, sort_order, created_at desc);
create trigger portfolio_entries_set_updated_at before update on public.portfolio_entries for each row execute function private.set_updated_at();
alter table public.portfolio_entries enable row level security;
alter table public.portfolio_entries force row level security;
revoke all on table public.portfolio_entries from anon, authenticated;
grant select on table public.portfolio_entries to anon, authenticated;
grant insert, update, delete on table public.portfolio_entries to authenticated;
create policy "Anyone can read published portfolio entries" on public.portfolio_entries for select to anon, authenticated using (is_published);
create policy "Portfolio owner has full entry access" on public.portfolio_entries for all to authenticated using ((select private.is_portfolio_admin())) with check ((select private.is_portfolio_admin()));

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  -- `[.]` instead of `\.`: a doubled backslash here becomes a regex literal
  -- backslash, which silently requires every email address to contain one.
  email text not null check (char_length(email) <= 254 and email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  subject text not null check (char_length(subject) between 1 and 180),
  message text not null check (char_length(message) between 1 and 8000),
  is_read boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
alter table public.contact_messages enable row level security;
alter table public.contact_messages force row level security;
revoke all on table public.contact_messages from anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;
grant select, update, delete on table public.contact_messages to authenticated;
create policy "Visitors can send contact messages" on public.contact_messages for insert to anon, authenticated with check (
  char_length(name) between 1 and 120 and char_length(subject) between 1 and 180 and char_length(message) between 1 and 8000
);
create policy "Portfolio owner can manage messages" on public.contact_messages for all to authenticated using ((select private.is_portfolio_admin())) with check ((select private.is_portfolio_admin()));

create table if not exists public.portfolio_analytics (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('page_view','cv_download')),
  path text not null default '/' check (char_length(path) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists portfolio_analytics_event_created_idx on public.portfolio_analytics (event_type, created_at desc);
alter table public.portfolio_analytics enable row level security;
alter table public.portfolio_analytics force row level security;
revoke all on table public.portfolio_analytics from anon, authenticated;
grant insert on table public.portfolio_analytics to anon, authenticated;
grant select on table public.portfolio_analytics to authenticated;
create policy "Visitors can record aggregate portfolio events" on public.portfolio_analytics for insert to anon, authenticated with check (event_type in ('page_view','cv_download'));
create policy "Portfolio owner can view analytics" on public.portfolio_analytics for select to authenticated using ((select private.is_portfolio_admin()));

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','application/pdf','text/plain','text/markdown','text/csv','application/json','video/mp4','video/webm']
where id = 'portfolio-media';

-- Seed the new structured collections from existing published/settings JSON so existing content is not lost.
insert into public.portfolio_entries (kind, title, summary, body, metadata, is_published, sort_order)
select 'experience', coalesce(item->>'role','Experience'), coalesce(item->>'summary',''), '', jsonb_build_object('organization',coalesce(item->>'organization',''),'period',coalesce(item->>'period','')), true, ord::integer
from public.portfolio_settings s cross join lateral jsonb_array_elements(coalesce(s.content->'experience','[]'::jsonb)) with ordinality as rows(item,ord)
where s.id=1 and not exists (select 1 from public.portfolio_entries where kind='experience');
insert into public.portfolio_entries (kind, title, summary, metadata, is_published, sort_order)
select 'skill_group', coalesce(item->>'title','Skills'), '', jsonb_build_object('items',coalesce(item->'items','[]'::jsonb)), true, ord::integer
from public.portfolio_settings s cross join lateral jsonb_array_elements(coalesce(s.content->'skills','[]'::jsonb)) with ordinality as rows(item,ord)
where s.id=1 and not exists (select 1 from public.portfolio_entries where kind='skill_group');
insert into public.portfolio_entries (kind, title, summary, metadata, is_published, sort_order)
select 'lab', coalesce(item->>'title','Experiment'), coalesce(item->>'description',''), '{}'::jsonb, true, ord::integer
from public.portfolio_settings s cross join lateral jsonb_array_elements(coalesce(s.content->'lab_activities','[]'::jsonb)) with ordinality as rows(item,ord)
where s.id=1 and not exists (select 1 from public.portfolio_entries where kind='lab');
insert into public.portfolio_entries (kind, title, summary, body, metadata, slug, is_published, sort_order)
select 'article', coalesce(item->>'title','Article'), coalesce(item->>'summary',''), coalesce(item->>'url',''), jsonb_build_object('year',coalesce(item->>'year','')), 'article-'||ord::text, true, ord::integer
from public.portfolio_settings s cross join lateral jsonb_array_elements(coalesce(s.content->'articles','[]'::jsonb)) with ordinality as rows(item,ord)
where s.id=1 and not exists (select 1 from public.portfolio_entries where kind='article');
