-- Rekap jumlah KW 4, KW 5, dan KW 6 per kelurahan SIMPATI BITUNG.
-- Jalankan sekali melalui Supabase Dashboard > SQL Editor.

create table if not exists public.rekap_kw_kelurahan (
  id uuid primary key default gen_random_uuid(),
  kecamatan text not null,
  kelurahan text not null,
  kw4 integer not null default 0 check (kw4 >= 0),
  kw5 integer not null default 0 check (kw5 >= 0),
  kw6 integer not null default 0 check (kw6 >= 0),
  updated_at timestamptz not null default now(),
  constraint rekap_kw_kelurahan_unique unique (kecamatan, kelurahan)
);

alter table public.rekap_kw_kelurahan enable row level security;

drop policy if exists "Public can read rekap KW kelurahan" on public.rekap_kw_kelurahan;
create policy "Public can read rekap KW kelurahan"
on public.rekap_kw_kelurahan
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert rekap KW kelurahan" on public.rekap_kw_kelurahan;
create policy "Admins can insert rekap KW kelurahan"
on public.rekap_kw_kelurahan
for insert
to authenticated
with check (
  exists (
    select 1 from public.user_roles
    where user_roles.user_id = auth.uid()
      and user_roles.role = 'admin'
  )
);

drop policy if exists "Admins can update rekap KW kelurahan" on public.rekap_kw_kelurahan;
create policy "Admins can update rekap KW kelurahan"
on public.rekap_kw_kelurahan
for update
to authenticated
using (
  exists (
    select 1 from public.user_roles
    where user_roles.user_id = auth.uid()
      and user_roles.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.user_roles
    where user_roles.user_id = auth.uid()
      and user_roles.role = 'admin'
  )
);

drop policy if exists "Admins can delete rekap KW kelurahan" on public.rekap_kw_kelurahan;
create policy "Admins can delete rekap KW kelurahan"
on public.rekap_kw_kelurahan
for delete
to authenticated
using (
  exists (
    select 1 from public.user_roles
    where user_roles.user_id = auth.uid()
      and user_roles.role = 'admin'
  )
);

grant select on public.rekap_kw_kelurahan to anon, authenticated;
grant insert, update, delete on public.rekap_kw_kelurahan to authenticated;

create or replace function public.touch_rekap_kw_kelurahan_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists rekap_kw_kelurahan_updated_at on public.rekap_kw_kelurahan;
create trigger rekap_kw_kelurahan_updated_at
before update on public.rekap_kw_kelurahan
for each row execute function public.touch_rekap_kw_kelurahan_updated_at();
