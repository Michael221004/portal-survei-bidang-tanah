-- SIMPATI: full sync Google Sheets -> Supabase.
-- Jalankan sekali di Supabase SQL Editor setelah google_sheets_sync.sql.
-- Fungsi berjalan atomik: jika upsert gagal, penghapusan juga dibatalkan.

create or replace function public.sync_google_sheet_parcels_full(
  p_kecamatan text,
  p_kelurahan text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_upserted integer := 0;
  v_deleted integer := 0;
  v_keys text[];
begin
  if auth.uid() is null or not exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid() and r.role = 'admin'
  ) then
    raise exception 'Akses ditolak: hanya administrator yang dapat menyinkronkan data.';
  end if;

  if nullif(trim(p_kecamatan), '') is null or nullif(trim(p_kelurahan), '') is null then
    raise exception 'Kecamatan dan kelurahan wajib diisi.';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Spreadsheet kosong atau tidak memiliki data valid. Data lama tidak dihapus.';
  end if;

  -- Nomor_Hak adalah identitas baris. Tolak payload yang tidak memiliki kunci.
  if exists (
    select 1
    from jsonb_to_recordset(p_items) as x(nomor_hak text)
    where nullif(trim(x.nomor_hak), '') is null
  ) then
    raise exception 'Ada baris tanpa Nomor_Hak. Sinkronisasi dibatalkan agar data tidak terhapus keliru.';
  end if;

  select array_agg(distinct trim(x.nomor_hak))
    into v_keys
  from jsonb_to_recordset(p_items) as x(nomor_hak text);

  insert into public.unmapped_land_parcels (
    kecamatan, kelurahan, nomor_hak, surat_ukur, land_area,
    measurement_year, kw, first_owner, last_owner, owner_name
  )
  select
    p_kecamatan,
    p_kelurahan,
    trim(x.nomor_hak),
    x.surat_ukur,
    x.land_area,
    x.measurement_year,
    x.kw,
    x.first_owner,
    x.last_owner,
    coalesce(x.owner_name, x.last_owner, x.first_owner)
  from jsonb_to_recordset(p_items) as x(
    nomor_hak text,
    surat_ukur text,
    land_area numeric,
    measurement_year integer,
    kw integer,
    first_owner text,
    last_owner text,
    owner_name text
  )
  on conflict (kecamatan, kelurahan, nomor_hak)
  do update set
    surat_ukur = excluded.surat_ukur,
    land_area = excluded.land_area,
    measurement_year = excluded.measurement_year,
    kw = excluded.kw,
    first_owner = excluded.first_owner,
    last_owner = excluded.last_owner,
    owner_name = excluded.owner_name;

  get diagnostics v_upserted = row_count;

  -- Hanya hapus data impor (nomor_hak terisi) pada kelurahan yang sedang disinkronkan.
  -- Baris manual tanpa nomor_hak dan status pemetaan admin tidak disentuh.
  delete from public.unmapped_land_parcels
  where kecamatan = p_kecamatan
    and kelurahan = p_kelurahan
    and nomor_hak is not null
    and not (trim(nomor_hak) = any(v_keys));

  get diagnostics v_deleted = row_count;

  return jsonb_build_object('upserted', v_upserted, 'deleted', v_deleted);
end;
$$;

revoke all on function public.sync_google_sheet_parcels_full(text, text, jsonb) from public;
grant execute on function public.sync_google_sheet_parcels_full(text, text, jsonb) to authenticated;
