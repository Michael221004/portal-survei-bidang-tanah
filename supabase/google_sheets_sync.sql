-- SIMPATI BITUNG: sinkronisasi data bidang tanah dari Google Sheets.
-- Jalankan sekali di Supabase Dashboard > SQL Editor.

-- Nomor_Hak (contoh 18.07.01.01.1.00008) menjadi kunci unik tiap baris sheet.
alter table public.unmapped_land_parcels
  add column if not exists nomor_hak text;

-- Indeks unik biasa (bukan parsial) agar bisa dipakai upsert.
-- Baris lama tanpa nomor_hak tidak terpengaruh (NULL dianggap berbeda).
create unique index if not exists unmapped_land_parcels_nomor_hak_uidx
  on public.unmapped_land_parcels (kecamatan, kelurahan, nomor_hak);
