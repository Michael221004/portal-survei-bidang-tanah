/**
 * Konten bagian "Informasi" di beranda.
 * Ganti/tambah item di sini. Untuk foto, taruh file di folder /public/informasi
 * lalu isi `image` (contoh: "/informasi/sosialisasi.jpg"). Jika kosong, kartu memakai latar polos.
 * `href` boleh tautan internal (/form) atau eksternal (https://...).
 */
export type InformasiItem = {
  id: string;
  category: string;
  title: string;
  summary: string;
  date?: string; // contoh: "3 Desember 2026"
  image?: string;
  href?: string;
};

export const informasiItems: InformasiItem[] = [
  {
    id: "panduan-formulir",
    category: "Panduan",
    title: "Cara mengisi Formulir SIMPATI",
    summary: "Siapkan data pemohon, lokasi bidang tanah, dan dokumen pendukung sebelum mengisi formulir.",
    href: "/form",
  },
  {
    id: "cari-bidang",
    category: "Layanan",
    title: "Cari bidang tanah belum terpetakan",
    summary: "Telusuri daftar bidang tanah berdasarkan nama pemilik atau kelurahan, lalu unduh tabelnya.",
    href: "/pencarian",
  },
  {
    id: "kw-456",
    category: "Pengetahuan",
    title: "Mengenal data KW 4, KW 5, dan KW 6",
    summary: "Fokus SIMPATI adalah meningkatkan kualitas data bidang tanah bersertipikat yang belum terpetakan atau belum valid.",
    href: "/#inovasi",
  },
  {
    id: "tahapan",
    category: "Program",
    title: "Tahapan pemetaan partisipatif",
    summary: "Dari klasterisasi data, pelatihan, pemetaan bersama masyarakat, hingga tindak lanjut Daftar K4.2.",
    href: "/#alur",
  },
  {
    id: "kontak",
    category: "Kontak",
    title: "Layanan Kantor Pertanahan Kota Bitung",
    summary: "Jam pelayanan, telepon, email, dan media sosial resmi Kantah Kota Bitung.",
    href: "/#hubungi-kami",
  },
];
