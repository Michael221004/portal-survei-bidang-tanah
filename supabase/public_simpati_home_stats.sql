-- Statistik agregat untuk angka di beranda SIMPATI.
-- Fungsi ini menghindari akses publik langsung ke tabel daftar sumber Google Sheets.
-- Jalankan sekali di Supabase Dashboard > SQL Editor.

create or replace function public.public_simpati_home_stats()
returns table (
  total_parcels bigint,
  kw456 bigint,
  active_sheets bigint
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    (select count(*) from public.unmapped_land_parcels),
    (select count(*) from public.unmapped_land_parcels where kw in (4, 5, 6)),
    (select count(*) from public.google_sheets_sources);
$$;

revoke all on function public.public_simpati_home_stats() from public;
grant execute on function public.public_simpati_home_stats() to anon, authenticated;
