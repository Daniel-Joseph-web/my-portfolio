alter table public.projects
  add column if not exists problem_statement text not null default '',
  add column if not exists solution text not null default '',
  add column if not exists media_urls text[] not null default '{}';
