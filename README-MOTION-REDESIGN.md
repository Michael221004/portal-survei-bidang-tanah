# SIMPATI BITUNG — Motion & Interaction Refresh

Penyegaran visual ini mempertahankan struktur halaman, rute, integrasi Supabase,
dan alur data yang sudah ada. Perubahan berfokus pada lapisan tampilan:

- Navigasi desktop memakai ikon Lucide dan state aktif yang lebih jelas.
- Header dibuat semi-transparan dengan blur dan bayangan lembut.
- Hero diberi kedalaman visual lewat gradasi dan ornamen garis bidang.
- Daftar informasi menjadi grid kartu responsif dengan hover yang halus.
- Bagian manfaat menjadi rail horizontal yang bisa digulir kiri-kanan.
- Tahapan pada layar ponsel menjadi timeline horizontal dengan scroll-snap.
- Tombol, input, kartu, dan tabel mendapat feedback interaksi yang konsisten.
- Animasi masuk dibuat singkat dan menghormati `prefers-reduced-motion`.

## Menjalankan

```bash
npm install
npm run dev
```

Lalu uji semua rute publik dan admin, terutama formulir, pencarian bidang,
rekap KW, impor Excel, autentikasi, dan operasi Supabase. Perubahan ini tidak
mengubah skema database atau logika bisnis.
