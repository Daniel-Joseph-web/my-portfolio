alter table public.projects
  add column if not exists key_features text[] not null default '{}',
  add column if not exists learning text not null default '';
