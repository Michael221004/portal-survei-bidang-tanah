# Perubahan alur Google Sheets SIMPATI

Perubahan pada halaman Admin > Kelola Bidang Tanah:

- Link pada bagian "Hubungkan Google Sheets bidang tanah" menjadi sumber utama.
- Tombol "Simpan link spreadsheet" menyimpan URL tersebut ke `google_sheets_config` (id `main`).
- Kolom link pada bagian pengujian/sinkronisasi di bawah mengambil URL yang sudah disimpan dan dibuat hanya-baca, sehingga tidak lagi menjadi sumber URL kedua.
- Tombol "Perbarui data" di bagian atas dan tombol sinkronisasi di bagian bawah menjalankan proses impor dari URL tersimpan ke `unmapped_land_parcels`.
- Setelah impor berhasil, daftar bidang tanah dimuat ulang dari Supabase.
- Lokasi kecamatan dan kelurahan tetap dipilih pada bagian sinkronisasi di bawah.

## Catatan penting

1. Ini adalah pembaruan langsung saat tombol ditekan, bukan sinkronisasi real-time per karakter saat spreadsheet diedit. Jadwal Cron lima menit tetap menjadi mekanisme otomatis jika sudah dikonfigurasi.
2. Implementasi pembaca saat ini memakai ekspor CSV Google Sheets. Karena itu spreadsheet harus dapat dibaca oleh server. Jangan membuka data pribadi kepemilikan tanah secara publik tanpa kewenangan/izin. Untuk spreadsheet privat, integrasi perlu memakai Google Sheets API dengan Service Account/OAuth.
3. Skema yang ada masih memakai satu konfigurasi `id = 'main'`; paket ini belum mengubahnya menjadi daftar banyak spreadsheet.
4. Jalankan SQL setup yang sudah ada jika belum pernah dijalankan: `supabase/google_sheets_config.sql`, `supabase/google_sheets_auto_sync.sql`, dan `supabase/google_sheets_sync.sql`.
5. Build Next.js belum dapat diverifikasi di lingkungan ini karena instalasi dependensi `npm ci` tidak selesai dan executable `next` tidak tersedia. Jalankan `npm ci` lalu `npm run build` sebelum deploy.
