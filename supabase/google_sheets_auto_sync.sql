-- Jalankan sekali di Supabase SQL Editor setelah google_sheets_config.sql.
-- Menyimpan lokasi tujuan sinkronisasi otomatis.
alter table public.google_sheets_config
  add column if not exists kecamatan text,
  add column if not exists kelurahan text;

-- Kunci unik untuk upsert: baris yang sudah ada akan diperbarui,
-- sementara is_mapped tetap dipertahankan karena tidak dikirim dalam payload.
alter table public.unmapped_land_parcels
  add column if not exists nomor_hak text;

create unique index if not exists unmapped_land_parcels_nomor_hak_uidx
  on public.unmapped_land_parcels (kecamatan, kelurahan, nomor_hak);
