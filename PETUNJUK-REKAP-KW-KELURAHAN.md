# Rekap KW per Kelurahan — SIMPATI BITUNG

## Perubahan
- Bagian **Impor dari Excel** di `/admin/bidang-belum-dipetakan` kini menerima rekap KW per kelurahan.
- Template Excel berisi satu sheet untuk setiap kecamatan Kota Bitung.
- Format header tiap sheet: `Wilayah / Nama Kecamatan`, `KW 4`, `KW 5`, `KW 6`, `Total`.
- Setiap baris setelah header berisi nama kelurahan dan jumlah KW 4, KW 5, KW 6.
- Nilai Total dihitung dari tiga kolom KW dan tidak perlu diisi manual.
- Impor ulang memperbarui pasangan kecamatan + kelurahan yang sama, bukan membuat duplikat.
- Halaman `/pencarian` memiliki dua tampilan: pencarian bidang tanah lama dan rekap jumlah KW per kelurahan. Tidak ada menu navbar baru.

## SQL Supabase
1. Buka `supabase/rekap_kw_kelurahan.sql`.
2. Salin seluruh isi file.
3. Buka Supabase Dashboard → SQL Editor → New query.
4. Tempel SQL dan klik Run.

Tabel baru `public.rekap_kw_kelurahan` terpisah dari `unmapped_land_parcels`, sehingga data bidang tanah dan fitur pencarian pemilik yang lama tetap tersimpan.

## Cara impor
1. Login sebagai administrator.
2. Buka menu Kelola Bidang Tanah seperti biasa.
3. Di bagian Impor dari Excel, klik Unduh template Excel.
4. Isi angka KW 4, KW 5, dan KW 6 pada sheet kecamatan yang sesuai. Nama kelurahan berada di kolom pertama.
5. Unggah file Excel.
6. Pengunjung membuka halaman Pencarian Bidang, lalu memilih tab **Lihat jumlah KW per kelurahan**.
7. Pilih KW 4, KW 5, atau KW 6 dan kecamatan untuk melihat jumlahnya.

## Catatan format
- File `.xlsx` atau `.xlsm`.
- Setiap sheet harus mempunyai nama kecamatan di judul `Wilayah / Nama Kecamatan` atau nama sheet.
- Kolom KW 4, KW 5, dan KW 6 wajib ada.
- Angka harus bilangan bulat nol atau lebih.
- Total pada file Excel boleh berupa rumus; aplikasi menghitung total kembali dari tiga nilai KW.
