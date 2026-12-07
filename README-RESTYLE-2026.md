# SIMPATI BITUNG — Restyle institusional

Pembaruan ini merombak tampilan halaman publik menjadi portal institusional bergaya editorial: tipografi tegas, grid informasi, warna navy, merah bata, dan aksen emas, tanpa ilustrasi atau gambar dekoratif.

## File yang diubah

- `app/page.tsx` — beranda, pengenalan program, tiga kelompok inovasi, platform digital, milestone, manfaat, dan statistik portal.
- `app/globals.css` — sistem visual baru untuk halaman publik dan penyesuaian responsif. Style formulir, admin, dan halaman bidang tanah yang sudah ada tetap disertakan.
- `components/PublicNavbar.tsx` — navigasi publik diperbarui.

## Isi tiga kelompok inovasi

1. Klasterisasi bidang tanah KW 4, 5, dan 6.
2. Platform digital berbagi data melalui E-Form SIMPATI BITUNG, Barcode/QR Code, Google Spreadsheets, dan WhatsApp.
3. Pemetaan partisipatif serta tindak lanjut data belum valid melalui Daftar K4.2.

Tiga kelompok ini merupakan penyajian ringkas atas ruang lingkup dan tahapan yang tercantum pada dokumen RAP SIMPATI BITUNG.

## Pemasangan

Salin file yang berubah ke path yang sama di repository GitHub, lalu commit ke branch `main`. Jangan menghapus file lain. Setelah Vercel selesai deployment, periksa beranda, formulir, login admin, halaman daftar bidang belum dipetakan, dan halaman admin pengelolaan bidang.

Catatan: proses instalasi dependensi dalam lingkungan penyusunan mengalami timeout, sehingga build produksi belum dapat diverifikasi di sini. Periksa hasil build Vercel setelah commit.


## Pembaruan navigasi dan interaksi

- Navigasi desktop memakai ikon Lucide dan menyediakan tautan langsung ke Hubungi Kami.
- Menu Portal pada beranda memakai ikon untuk setiap layanan; bagian Hubungi Kami juga memakai ikon kanal kontak dan media sosial.
- Carousel informasi mendukung tombol kiri/kanan, geser sentuh, gulir horizontal, dan auto-scroll yang berhenti sementara saat pengguna berinteraksi.
- Sistem CSS tunggal pada `app/globals.css` tetap menjadi sumber gaya seluruh halaman publik dan admin; jangan mengganti file ini dengan stylesheet parsial.
