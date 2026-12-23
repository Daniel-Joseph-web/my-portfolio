create or replace function private.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    lower(coalesce((select auth.jwt() ->> 'email'), '')) in (
      'josepholuwafemidaniel@gmail.com',
      'bigsgrace854@gmail.com',
      'lotusharper460@gmail.com'
    )
    and coalesce((select auth.jwt() ->> 'email_verified'), 'false') = 'true'
    and coalesce((select auth.jwt() -> 'firebase' ->> 'sign_in_provider'), '') = 'google.com';
$$;
revoke all on function private.is_portfolio_admin() from public, anon;
grant execute on function private.is_portfolio_admin() to authenticated;
