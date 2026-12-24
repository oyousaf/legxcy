-- Profiles: people see and edit only their own, and nobody can choose a role.
-- Safe to run more than once.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "debug all select" on public.profiles;
drop policy if exists "debug all insert" on public.profiles;

-- The dashboard counts customers. This goes through is_admin() because a
-- profiles policy that reads profiles itself would recurse.
drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles" on public.profiles
  for select to authenticated using ((select public.is_admin()));

-- The old version of this one did recurse, which failed every profile update.
drop policy if exists "Admin can update any profile" on public.profiles;
create policy "Admin can update any profile" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- New profiles take the default role, 'customer'. Roles change only in SQL.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, name, email), update (name, email) on public.profiles to authenticated;

-- Vouchers: customers can read the one they hold. Claiming and releasing
-- happens in the api function; only admins write to the table directly.
drop policy if exists "Users or admins can insert coupons" on public.coupons;
drop policy if exists "Users or admins can update coupons" on public.coupons;
drop policy if exists "Users or admins can delete coupons" on public.coupons;

drop policy if exists "Admins can insert coupons" on public.coupons;
create policy "Admins can insert coupons" on public.coupons
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "Admins can update coupons" on public.coupons;
create policy "Admins can update coupons" on public.coupons
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins can delete coupons" on public.coupons;
create policy "Admins can delete coupons" on public.coupons
  for delete to authenticated using ((select public.is_admin()));
