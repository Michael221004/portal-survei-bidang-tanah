-- Rekap KW 4, KW 5, dan KW 6 tingkat kecamatan untuk SIMPATI BITUNG
create table if not exists public.rekap_kw_kecamatan (
  id uuid primary key default gen_random_uuid(),
  kecamatan text not null unique,
  kw4 numeric not null default 0 check (kw4 >= 0),
  kw5 numeric not null default 0 check (kw5 >= 0),
  kw6 numeric not null default 0 check (kw6 >= 0),
  updated_at timestamptz not null default now()
);

alter table public.rekap_kw_kecamatan enable row level security;

drop policy if exists "public can view rekap kw" on public.rekap_kw_kecamatan;
create policy "public can view rekap kw"
on public.rekap_kw_kecamatan for select to anon, authenticated
using (true);

drop policy if exists "admins can insert rekap kw" on public.rekap_kw_kecamatan;
create policy "admins can insert rekap kw"
on public.rekap_kw_kecamatan for insert to authenticated
with check (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

drop policy if exists "admins can update rekap kw" on public.rekap_kw_kecamatan;
create policy "admins can update rekap kw"
on public.rekap_kw_kecamatan for update to authenticated
using (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
))
with check (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

drop policy if exists "admins can delete rekap kw" on public.rekap_kw_kecamatan;
create policy "admins can delete rekap kw"
on public.rekap_kw_kecamatan for delete to authenticated
using (exists (
  select 1 from public.user_roles r
  where r.user_id = auth.uid() and r.role = 'admin'
));

grant select on public.rekap_kw_kecamatan to anon, authenticated;
grant insert, update, delete on public.rekap_kw_kecamatan to authenticated;

drop trigger if exists set_rekap_kw_updated_at on public.rekap_kw_kecamatan;
create or replace function public.set_rekap_kw_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger set_rekap_kw_updated_at
before update on public.rekap_kw_kecamatan
for each row execute function public.set_rekap_kw_updated_at();
