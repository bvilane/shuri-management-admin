-- Admin access: the login page could not see admin_users (RLS, no policy), so
-- every email was rejected, and signed-in admins had no read access to the
-- submission tables. Both checks now go through security-definer functions so
-- the allowlist itself is never exposed. An entry starting with '@' admits the
-- whole domain (e.g. '@shurimanagement.com').

create or replace function public.is_admin_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(trim(p_email))
       or (email like '@%' and lower(trim(p_email)) like '%' || lower(email))
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
       or (email like '@%' and lower(coalesce(auth.jwt() ->> 'email', '')) like '%' || lower(email))
  );
$$;

revoke all on function public.is_admin_email(text) from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin_email(text) to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- Signed-in admins can read submissions; nobody else can.
grant select on public.contact_submissions, public.lead_submissions, public.newsletter_subscribers to authenticated;

create policy admin_select on public.contact_submissions
  for select to authenticated using ((select public.is_admin()));
create policy admin_select on public.lead_submissions
  for select to authenticated using ((select public.is_admin()));
create policy admin_select on public.newsletter_subscribers
  for select to authenticated using ((select public.is_admin()));

-- Client roles never need these; TRUNCATE in particular bypasses RLS.
revoke truncate, references, trigger on public.admin_users, public.contact_submissions,
  public.lead_submissions, public.newsletter_subscribers from anon, authenticated;
revoke select on public.admin_users from anon, authenticated;

insert into public.admin_users (email)
select '@shurimanagement.com'
where not exists (select 1 from public.admin_users where email = '@shurimanagement.com');
