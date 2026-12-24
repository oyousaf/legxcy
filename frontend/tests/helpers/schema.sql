-- The live database as it stood before supabase/migrations, cut down to what
-- the access rules touch. Two of these policies are the bugs the first
-- migration fixes, so they're kept as they were.
create role anon;
create role authenticated;
create schema auth;
grant usage on schema auth, public to anon, authenticated;

create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.user', true), '')::uuid $$;

create table public.profiles (
  id uuid primary key references auth.users (id),
  name text not null default '',
  role text not null default 'customer',
  "createdAt" timestamptz not null default now(),
  email text not null default ''
);
create table public.coupons (
  id text primary key,
  code text not null,
  "discountPercentage" integer not null,
  "userId" text not null
);

alter table public.profiles enable row level security;
alter table public.coupons enable row level security;
grant all on public.profiles, public.coupons to anon, authenticated;

create policy "debug all select" on public.profiles for select to authenticated using (true);
create policy "debug all insert" on public.profiles for insert to authenticated with check (true);
create policy "Users can select their own profile" on public.profiles for select using (id = (select auth.uid()));
create policy "Users can insert their own profile" on public.profiles for insert with check (id = (select auth.uid()));
create policy "Users can update their own profile" on public.profiles for update using (id = (select auth.uid()));
create policy "Users can delete their own profile" on public.profiles for delete using (id = (select auth.uid()));
create policy "Admin can update any profile" on public.profiles for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Users or admins can read coupons" on public.coupons for select
  using ("userId" = auth.uid()::text or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Users or admins can insert coupons" on public.coupons for insert
  with check ("userId" = auth.uid()::text or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Users or admins can update coupons" on public.coupons for update
  using ("userId" = auth.uid()::text or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Users or admins can delete coupons" on public.coupons for delete
  using ("userId" = auth.uid()::text or exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
