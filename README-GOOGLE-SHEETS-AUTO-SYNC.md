# Sinkronisasi otomatis Google Sheets → SIMPATI

## Perubahan
- Endpoint server `GET /api/google-sheets/sync` dilindungi `Authorization: Bearer <CRON_SECRET>`.
- Data dibaca dari link Sheet yang tersimpan di `google_sheets_config`.
- Lokasi kecamatan/kelurahan tujuan disimpan dari halaman admin.
- Upsert menggunakan `kecamatan,kelurahan,nomor_hak`; status `is_mapped` tidak dikirim sehingga keputusan pemetaan admin tidak ditimpa.
- Kolom hasil olahan: Nomor_Hak (kunci), Surat_Ukur, Luas, KW, Pemilik_Pertama, Pemilik_Akhir, dan tahun hasil ekstraksi dari Surat_Ukur.

## 1. Supabase SQL
Jalankan berurutan di Supabase SQL Editor:
1. `supabase/google_sheets_config.sql` (jika belum pernah dijalankan).
2. `supabase/google_sheets_auto_sync.sql`.

Pastikan tabel `unmapped_land_parcels` sudah dibuat melalui skema/impor yang digunakan proyek.

## 2. Environment variables Vercel
Tambahkan pada Project → Settings → Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (atau publishable key yang sudah dipakai proyek)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; jangan gunakan awalan NEXT_PUBLIC)
- `CRON_SECRET` (nilai acak panjang, minimal 32 karakter)

Redeploy setelah mengubah environment variables.

## 3. Simpan konfigurasi di admin
Masuk Admin → Bidang Belum Dipetakan. Masukkan link Google Sheets, pilih kecamatan dan kelurahan tujuan pada bagian sinkronisasi, lalu simpan link. Pastikan file Sheet memang dapat dibaca oleh server. Implementasi CSV ini memerlukan akses Viewer melalui link; jangan mengaktifkan akses publik untuk data pribadi tanpa kewenangan dan persetujuan yang sah. Untuk Sheet privat, endpoint perlu diubah memakai Google Service Account/OAuth.

## 4. Jadwalkan setiap 5 menit
Aktifkan ekstensi `pg_cron`, `pg_net`, dan Vault di Supabase. Buat Vault secrets:
- `simpati_sync_url`: URL produksi + `/api/google-sheets/sync`
- `simpati_cron_secret`: nilai yang sama persis dengan `CRON_SECRET` Vercel

Kemudian jalankan `supabase/google_sheets_schedule.sql`.

## 5. Verifikasi
- Buka `/api/google-sheets/sync` tanpa token: harus mendapat HTTP 401.
- Periksa `cron.job` dan `cron.job_run_details` di Supabase.
- Periksa halaman pencarian setelah sinkronisasi.

Jadwal lima menit dijalankan oleh Supabase Cron, bukan Vercel Cron.
