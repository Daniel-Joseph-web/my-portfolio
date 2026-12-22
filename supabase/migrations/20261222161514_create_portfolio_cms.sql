create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users as u
    where u.id = (select auth.uid())
      and lower(coalesce(u.email, '')) = 'bigsgrace854@gmail.com'
  );
$$;
revoke all on function private.is_portfolio_admin() from public, anon;
grant execute on function private.is_portfolio_admin() to authenticated;

create table public.portfolio_settings (
  id smallint primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  subtitle text not null default '',
  category text not null default 'Software engineering',
  description text not null default '',
  year text not null default '',
  tags text[] not null default '{}',
  project_url text,
  repo_url text,
  cover_image_url text,
  accent text not null default '#6957e8',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_project_urls check (
    (project_url is null or project_url ~ '^https?://') and
    (repo_url is null or repo_url ~ '^https?://')
  )
);
create index projects_published_order_idx on public.projects (is_published, sort_order, created_at desc);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public, anon, authenticated;
create trigger portfolio_settings_set_updated_at before update on public.portfolio_settings for each row execute function private.set_updated_at();
create trigger projects_set_updated_at before update on public.projects for each row execute function private.set_updated_at();

alter table public.portfolio_settings enable row level security;
alter table public.portfolio_settings force row level security;
alter table public.projects enable row level security;
alter table public.projects force row level security;

revoke all on table public.portfolio_settings, public.projects from anon, authenticated;
grant select on table public.portfolio_settings, public.projects to anon, authenticated;
grant insert, update, delete on table public.portfolio_settings, public.projects to authenticated;

create policy "Anyone can read published portfolio settings" on public.portfolio_settings for select to anon, authenticated using (is_published);
create policy "Portfolio owner has full settings access" on public.portfolio_settings for all to authenticated using ((select private.is_portfolio_admin())) with check ((select private.is_portfolio_admin()));
create policy "Anyone can read published projects" on public.projects for select to anon, authenticated using (is_published);
create policy "Portfolio owner has full project access" on public.projects for all to authenticated using ((select private.is_portfolio_admin())) with check ((select private.is_portfolio_admin()));

insert into public.portfolio_settings (id, content, is_published)
values (1, '{"brand":"Daniel Joseph","full_name":"Daniel Joseph","role":"Engineer","hero_eyebrow":"Engineer · Product builder","hero_title":"Digital ideas.\nEngineered to matter.","hero_description":"I turn thoughtful ideas into digital experiences people can actually use.","availability":"Based in Nigeria · Working everywhere","portrait_url":"/images/portrait-cutout.png","about_heading":"Curiosity, with a purpose.","about_body":"I’m Daniel, an engineer who loves exploring the space where solid software meets thoughtful design. I care about the details: how a product feels, the problems it solves, and the people who rely on it.\n\nThis is where I share a few experiments, tools, and ideas I’ve had the joy of bringing to life.","focus_areas":["Product engineering","Thoughtful interfaces","Creative problem-solving","Always learning"],"services":[{"title":"Digital products","description":"From an early idea to a thoughtful, working experience."},{"title":"Web engineering","description":"Fast, responsive applications built to make everyday things easier."},{"title":"Interface craft","description":"Clear, considered interfaces that feel as good as they work."}],"contact_heading":"Have a good idea?","contact_body":"I’m always up for a conversation about thoughtful products, interesting problems, and what we could build together.","email":"bigsgrace854@gmail.com","social_links":[{"label":"GitHub","url":"https://github.com/Daniel-Joseph-web"}],"site_title":"Daniel Joseph — Engineer","site_description":"Engineer building thoughtful digital experiences.","location":"Nigeria"}'::jsonb, true)
on conflict (id) do nothing;

insert into public.projects (slug,title,subtitle,category,description,year,tags,repo_url,accent,is_featured,is_published,sort_order) values
('estate-vision','Estate Vision','Finding the moment that matters.','AI · Video intelligence','A video intelligence product that makes footage easier to search, understand, and act on.','2026',array['TypeScript','Next.js','AI'], 'https://github.com/Daniel-Joseph-web/estate-vision','#7268ff',true,true,1),
('vera-pay','VeraPay','Payments that follow the proof.','Fintech · Product engineering','A milestone-gated payment platform exploring how clear verification can bring more confidence to payments.','2026',array['TypeScript','Payments','AI'], 'https://github.com/Daniel-Joseph-web/Vera-pay','#167c77',true,true,2),
('nifemi','Nifemi','The connected world, thoughtfully built.','Engineering · Personal project','A portfolio exploring embedded systems, artificial intelligence, robotics, and connected devices.','2026',array['TypeScript','Next.js','Engineering'], 'https://github.com/Daniel-Joseph-web/NIFEMI','#d57942',true,true,3)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media','portfolio-media',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy "Anyone can view portfolio media" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio-media');
create policy "Portfolio owner can upload media" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-media' and (select private.is_portfolio_admin()));
create policy "Portfolio owner can update media" on storage.objects for update to authenticated using (bucket_id = 'portfolio-media' and (select private.is_portfolio_admin())) with check (bucket_id = 'portfolio-media' and (select private.is_portfolio_admin()));
create policy "Portfolio owner can delete media" on storage.objects for delete to authenticated using (bucket_id = 'portfolio-media' and (select private.is_portfolio_admin()));
