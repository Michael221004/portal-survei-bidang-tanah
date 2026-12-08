-- Sembunyikan sementara data impor Excel lama dari publik (data tidak dihapus).
-- Hanya baris hasil sinkronisasi Google Sheets (punya nomor_hak) yang dapat dibaca pengunjung.
-- Admin tetap melihat semua data lewat kebijakan "admins can manage unmapped parcels".

drop policy if exists "public can read unmapped parcels" on public.unmapped_land_parcels;
create policy "public can read unmapped parcels"
  on public.unmapped_land_parcels for select to anon, authenticated
  using (is_mapped = false and nomor_hak is not null);

-- Untuk menampilkan semua data lagi, jalankan:
-- drop policy if exists "public can read unmapped parcels" on public.unmapped_land_parcels;
-- create policy "public can read unmapped parcels"
--   on public.unmapped_land_parcels for select to anon, authenticated
--   using (is_mapped = false);
