# Konfigurasi link Google Sheets SIMPATI

Tahap ini menambahkan form admin untuk menyimpan URL spreadsheet utama.

## Setup Supabase
1. Buka Supabase Dashboard → SQL Editor.
2. Jalankan seluruh isi `supabase/google_sheets_config.sql`.
3. Login ke SIMPATI menggunakan akun dengan role `admin`.
4. Buka Admin → Bidang Belum Dipetakan, masukkan URL Google Sheets, lalu klik **Simpan link spreadsheet**.

Tabel `google_sheets_config` hanya dapat dibaca/ditulis oleh pengguna terautentikasi yang memiliki role `admin`.

## Status integrasi
Form ini menyimpan URL dan ID spreadsheet. Ini belum membaca isi sheet atau menyinkronkan baris ke daftar pencarian. Tahap berikutnya memerlukan akses Google Sheets API/Apps Script, pemetaan header kolom, serta aturan ID unik dan penghapusan aman. Jangan menghapus tabel `unmapped_land_parcels` atau mengaktifkan penghapusan massal sebelum proses sinkronisasi diuji.
