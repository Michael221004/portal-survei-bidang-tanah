-- Jalankan sekali di Supabase SQL Editor.
create table if not exists public.google_sheets_config (
  id text primary key check (id = 'main'),
  spreadsheet_url text not null,
  spreadsheet_id text not null,
  updated_at timestamptz not null default now()
);

alter table public.google_sheets_config enable row level security;

drop policy if exists "admins can read Google Sheets config" on public.google_sheets_config;
create policy "admins can read Google Sheets config"
on public.google_sheets_config for select to authenticated
using (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

drop policy if exists "admins can insert Google Sheets config" on public.google_sheets_config;
create policy "admins can insert Google Sheets config"
on public.google_sheets_config for insert to authenticated
with check (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

drop policy if exists "admins can update Google Sheets config" on public.google_sheets_config;
create policy "admins can update Google Sheets config"
on public.google_sheets_config for update to authenticated
using (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
))
with check (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

grant select, insert, update on public.google_sheets_config to authenticated;
