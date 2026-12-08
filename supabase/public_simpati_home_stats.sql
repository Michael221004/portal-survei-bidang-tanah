-- Statistik agregat untuk angka di beranda SIMPATI.
-- Fungsi ini hanya mengembalikan jumlah bidang dan kecamatan, bukan daftar data.
-- Jalankan di Supabase Dashboard > SQL Editor setelah memperbarui aplikasi.

drop function if exists public.public_simpati_home_stats();

create function public.public_simpati_home_stats()
returns table (
  total_parcels bigint,
  kw456 bigint,
  total_districts bigint
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    (select count(*) from public.unmapped_land_parcels),
    (select count(*) from public.unmapped_land_parcels where kw in (4, 5, 6)),
    (
      select count(distinct btrim(kecamatan))
      from public.unmapped_land_parcels
      where nullif(btrim(kecamatan), '') is not null
    );
$$;

revoke all on function public.public_simpati_home_stats() from public;
grant execute on function public.public_simpati_home_stats() to anon, authenticated;
