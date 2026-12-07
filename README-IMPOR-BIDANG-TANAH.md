# Impor Excel Bidang Tanah SIMPATI BITUNG

## Format yang didukung

Satu file `.xlsx` untuk satu kelurahan. Admin memilih kecamatan dan kelurahan tujuan sebelum memilih file. Sistem tidak menyimpulkan kelurahan dari nama file.

Header utama yang dikenali:

- `Surat_Ukur` (wajib)
- `Luas`
- `KW`
- `Pemilik_Pertama`
- `Pemilik_Akhir` (wajib)
- `Kolom 1` (tahun surat ukur)

Sejumlah variasi header seperti `Nomor Surat Ukur`, `Luas Tanah`, `Jenis KW`, `Pemilik Terakhir`, dan `Tahun` juga dikenali. Header dapat berada di salah satu dari 20 baris pertama pada setiap sheet. Data dari semua sheet dalam file akan dibaca.

## Cara memasang ke GitHub

1. Ekstrak ZIP project dan salin perubahan project ini ke folder repository lokal SIMPATI.
2. Pastikan file `app/admin/bidang-belum-dipetakan/page.tsx` sudah berisi bagian **Impor data bidang tanah dari Excel**.
3. Commit dan push perubahan ke branch yang digunakan Vercel (biasanya `main`).
4. Tunggu deployment Vercel selesai.
5. Sebelum menggunakan fitur, buka Supabase Dashboard → SQL Editor.
6. Jalankan seluruh isi `supabase/import_bidang_tanah_excel.sql` satu kali.
7. Login sebagai admin SIMPATI, buka **Admin → Kelola Bidang Tanah**.
8. Pilih kecamatan, pilih kelurahan, lalu unggah file `.xlsx`.

## Cara kerja

1. ExcelJS membaca header dan baris pada setiap sheet.
2. Sistem memetakan kolom Excel ke field database.
3. Sistem mengambil tahun dari `Kolom 1`; jika kosong, sistem mencoba mengambil tahun 4 digit di akhir `Surat_Ukur`.
4. Nilai KW seperti `KW4`, `KW 4`, atau `4` disimpan sebagai angka `4`.
5. Nomor surat ukur yang sama pada kelurahan terpilih diperbarui; nomor yang belum ada ditambahkan sebagai data baru.
6. Data baru menggunakan status `is_mapped = false`, sehingga dapat ditemukan di halaman pencarian publik.

## Catatan penting

- Gunakan `.xlsx`; format `.xls` lama perlu disimpan ulang sebagai `.xlsx`.
- Nama kolom wajib untuk pengenal baris adalah `Surat_Ukur` dan `Pemilik_Akhir`. Kolom lain boleh kosong.
- Satu file saat ini diasumsikan untuk satu kelurahan yang dipilih admin. Jika kelak satu file berisi banyak kelurahan, proses deteksi wilayah perlu diperluas.
- Pastikan kebijakan RLS dan akun admin di Supabase sesuai. SQL migrasi memberikan akses baca publik hanya untuk data `is_mapped = false`, serta akses kelola untuk role admin.
- File sumber tidak diarsipkan ke Supabase Storage; browser membaca file lalu memasukkan datanya ke tabel database.
- Impor memproses baris satu per satu agar data lama dengan nomor surat ukur yang sama dapat diperbarui. Untuk file sangat besar, proses dapat ditingkatkan menjadi impor batch melalui server.
