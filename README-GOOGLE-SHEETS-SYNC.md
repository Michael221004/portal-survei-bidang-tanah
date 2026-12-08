# Sinkronisasi Google Sheets → pencarian publik

1. Supabase → SQL Editor: jalankan `supabase/google_sheets_sync.sql` (sekali).
2. Google Sheets: file harus berformat Google Sheets (bukan .xlsm; jika judul masih ada ".xlsm", pilih File → Simpan sebagai Google Sheets) dan dibagikan ke "Siapa saja yang memiliki link" (Viewer).
3. Admin → Kelola Bidang Tanah → "Uji koneksi & sinkronkan per kelurahan": tempel link tab, pilih kecamatan/kelurahan, klik Uji koneksi lalu Sinkronkan.

Kolom yang dibaca: Nomor_Hak (kunci unik), Surat_Ukur, Luas, KW, Pemilik_Pertama, Pemilik_Akhir.
Tahun diambil dari akhir Surat_Ukur (GS.02062/1981 → 1981). Kolom lain tidak disimpan.
Halaman publik menampilkan: pemilik pertama, pemilik akhir, luas, KW, tahun.
