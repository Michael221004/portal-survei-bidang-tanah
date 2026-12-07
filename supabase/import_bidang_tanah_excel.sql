-- SIMPATI BITUNG: dukungan impor Excel data bidang tanah individual.
-- Jalankan sekali melalui Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

-- Tabel utama yang digunakan halaman admin dan pencarian publik.
create table if not exists public.unmapped_land_parcels (
  id uuid primary key default gen_random_uuid(),
  kecamatan text not null,
  kelurahan text not null,
  land_area numeric,
  measurement_year integer,
  owner_name text,
  kw integer,
  first_owner text,
  last_owner text,
  is_mapped boolean not null default false,
  created_at timestamptz not null default now()
);

-- Tambahkan nomor surat ukur tanpa menghapus data yang sudah ada.
alter table public.unmapped_land_parcels
  add column if not exists surat_ukur text;

create index if not exists unmapped_land_parcels_owner_search_idx
  on public.unmapped_land_parcels using gin (
    to_tsvector('simple', coalesce(first_owner, '') || ' ' || coalesce(last_owner, '') || ' ' || coalesce(owner_name, ''))
  );
create index if not exists unmapped_land_parcels_region_idx
  on public.unmapped_land_parcels (kecamatan, kelurahan);
create index if not exists unmapped_land_parcels_surat_ukur_idx
  on public.unmapped_land_parcels (kecamatan, kelurahan, surat_ukur);

alter table public.unmapped_land_parcels enable row level security;

-- Pengunjung hanya dapat membaca data yang belum dipetakan.
drop policy if exists "public can read unmapped parcels" on public.unmapped_land_parcels;
create policy "public can read unmapped parcels"
  on public.unmapped_land_parcels for select to anon, authenticated
  using (is_mapped = false);

-- Admin dapat mengelola seluruh data bidang tanah.
drop policy if exists "admins can manage unmapped parcels" on public.unmapped_land_parcels;
create policy "admins can manage unmapped parcels"
  on public.unmapped_land_parcels for all to authenticated
  using (exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role = 'admin'
  ))
  with check (exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role = 'admin'
  ));

grant select on public.unmapped_land_parcels to anon, authenticated;
grant insert, update, delete on public.unmapped_land_parcels to authenticated;
