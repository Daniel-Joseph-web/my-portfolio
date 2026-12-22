create or replace function public.admin_portfolio_metrics()
returns table (visitor_count bigint, cv_download_count bigint, message_count bigint, unread_count bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    (select count(distinct a.visitor_key) from public.portfolio_analytics as a where a.event_type = 'page_view' and a.visitor_key is not null),
    (select count(*) from public.portfolio_analytics as a where a.event_type = 'cv_download'),
    (select count(*) from public.contact_messages as m),
    (select count(*) from public.contact_messages as m where not m.is_archived and not m.is_read);
$$;
revoke all on function public.admin_portfolio_metrics() from public, anon;
grant execute on function public.admin_portfolio_metrics() to authenticated;
