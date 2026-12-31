-- Fix the email validation regex on public.contact_messages.
--
-- 20261222215956_expand_portfolio_cms.sql created this constraint with `\.`,
-- and the escaping was doubled in the process of applying it to the hosted
-- database, leaving the stored regex as `\\.`. In PostgreSQL regex syntax that
-- is "a literal backslash followed by any character", so the constraint
-- required every email address to contain a backslash. Every submission from
-- the public contact form was rejected with
-- `23514 contact_messages_email_check`, which the API surfaced as a generic
-- 503 ("We could not send your message right now").
--
-- `[.]` is used so the pattern contains no backslash and cannot be mangled by
-- another escaping layer. The pattern is intentionally identical in behaviour
-- to the original intent: one `@`, no whitespace, and a dot in the domain.

alter table public.contact_messages drop constraint if exists contact_messages_email_check;

alter table public.contact_messages add constraint contact_messages_email_check
  check (
    char_length(email) <= 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  );
