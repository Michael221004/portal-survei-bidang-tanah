# Sinkronisasi penuh Google Sheets ke SIMPATI

Tombol **Perbarui data dari spreadsheet** sekarang menjalankan full sync untuk kecamatan dan kelurahan yang dipilih.

## Perilaku
- Baris baru di sheet ditambahkan ke `unmapped_land_parcels`.
- Baris dengan `Nomor_Hak` sama diperbarui, termasuk nama pemilik yang diubah atau dikosongkan.
- Baris yang `Nomor_Hak`-nya sudah tidak ada pada sheet dihapus dari database untuk kecamatan dan kelurahan yang sedang disinkronkan. Jika nomor hak masih ada tetapi nama pemilik dikosongkan di sheet, nama di database ikut dikosongkan sehingga tidak lagi cocok pada pencarian nama.
- Baris manual tanpa `nomor_hak` tidak dihapus.
- `is_mapped` tidak diubah pada baris yang tetap ada.
- Jika sheet kosong atau tidak memiliki data valid, sinkronisasi dibatalkan agar tidak terjadi penghapusan massal.

## Setup wajib
1. Pastikan `google_sheets_config` dan kolom `kecamatan`, `kelurahan` tersedia.
2. Pastikan `unmapped_land_parcels.nomor_hak` tersedia dan indeks unik `(kecamatan, kelurahan, nomor_hak)` sudah dibuat dengan menjalankan `supabase/google_sheets_sync.sql`.
3. Jalankan `supabase/google_sheets_full_sync.sql` di Supabase SQL Editor.
4. Deploy aplikasi ke Vercel.
5. Masuk sebagai admin, pilih kecamatan dan kelurahan, lalu tekan **Perbarui data dari spreadsheet**.

Fungsi RPC memeriksa role admin dan menjalankan upsert serta penghapusan dalam satu transaksi. Data spreadsheet hanya dapat dibaca jika izin Google Sheets pada sumber mengizinkan akses server sesuai konfigurasi pembaca yang dipakai.

Catatan: sinkronisasi menganggap satu kombinasi kecamatan/kelurahan pada satu waktu berasal dari satu spreadsheet utama yang sedang dipilih. Jangan gunakan sumber berbeda untuk kelurahan yang sama tanpa rancangan identitas sumber tambahan.
