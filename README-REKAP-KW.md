# Fitur Rekap KW Kecamatan — SIMPATI BITUNG

## Yang ditambahkan
- Halaman publik: `/rekap-kw`
- Halaman admin: `/admin/rekap-kw`
- Menu publik dan menu sidebar administrator.
- Impor Excel `.xlsx` / `.xlsm` dengan kolom `Nama Kecamatan`, `KW 4`, `KW 5`, `KW 6`.
- Data kecamatan yang sudah ada akan diperbarui saat impor ulang (upsert), bukan digandakan.
- Total dihitung otomatis dari KW 4 + KW 5 + KW 6.
- Template Excel dapat diunduh dari halaman admin.

## Langkah pemasangan database
1. Buka Supabase Dashboard → SQL Editor.
2. Buka file `supabase/rekap_kw_kecamatan.sql` dari project ini.
3. Salin seluruh SQL ke SQL Editor lalu klik Run.
4. Pastikan akun admin sudah memiliki `role = admin` pada tabel `user_roles`.

## Cara menggunakan
1. Jalankan/deploy project yang sudah diperbarui.
2. Login ke `/admin`.
3. Buka menu **Rekap KW Kecamatan**.
4. Unduh template Excel atau pilih file Excel sendiri dengan kolom Nama Kecamatan, KW 4, KW 5, KW 6.
5. Isi nilai angka (boleh nol), lalu unggah. Jika kecamatan sudah ada, nilainya akan diperbarui.
6. Masyarakat melihat hasilnya di `/rekap-kw`.

Daftar nama kecamatan yang diterima mengikuti daftar kecamatan di `lib/kelurahan.ts` (Aertembaga, Girian, Lembeh Selatan, Lembeh Utara, Madidir, Maesa, Matuari, Ranowulu).

## Catatan
Fitur ini menggunakan tabel baru `rekap_kw_kecamatan`, terpisah dari `unmapped_land_parcels` dan tidak mengubah fitur pencarian bidang tanah yang sudah ada. File Excel asli belum diberikan, jadi impor dibuat mengikuti format kolom yang telah disepakati.
