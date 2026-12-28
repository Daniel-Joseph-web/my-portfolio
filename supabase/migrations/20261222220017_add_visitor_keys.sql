alter table public.portfolio_analytics add column if not exists visitor_key text;
drop policy if exists "Visitors can record aggregate portfolio events" on public.portfolio_analytics;
create policy "Visitors can record aggregate portfolio events" on public.portfolio_analytics for insert to anon, authenticated with check (
  event_type in ('page_view','cv_download') and (visitor_key is null or visitor_key ~ '^[0-9a-f-]{36}$')
);
