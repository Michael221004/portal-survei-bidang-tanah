/**
 * Konten bagian "Informasi dan berita SIMPATI" di beranda.
 * Ganti/tambah item di sini. Foto/ilustrasi disimpan di /public/informasi
 * lalu diisi lewat `image` (contoh: "/informasi/sosialisasi.webp").
 * `fit: "contain"` dipakai untuk gambar yang hampir persegi agar tidak terpotong.
 * `href` boleh tautan internal (/form) atau eksternal (https://...).
 */
export type InformasiItem = {
  id: string;
  category: string;
  title: string;
  summary: string;
  date?: string; // contoh: "3 Desember 2026"
  image?: string;
  imageAlt?: string;
  fit?: "cover" | "contain";
  href?: string;
};

export const informasiItems: InformasiItem[] = [
  {
    id: "panduan-formulir",
    category: "Panduan",
    title: "Cara mengisi Formulir SIMPATI",
    summary: "Siapkan data pemohon, lokasi bidang tanah, dan dokumen pendukung sebelum mengisi formulir.",
    image: "/informasi/formulir-simpati.webp",
    imageAlt: "Petugas menunjukkan Formulir Pengisian Bidang Tanah SIMPATI Bitung",
    fit: "contain",
    href: "/form",
  },
  {
    id: "cari-bidang",
    category: "Layanan",
    title: "Cari bidang tanah belum terpetakan",
    summary: "Telusuri bidang tanah berdasarkan nama pemilik atau kelurahan, lalu unduh tabelnya.",
    image: "/informasi/pencarian-bidang.webp",
    imageAlt: "Petugas menunjukkan pencarian bidang tanah belum terpetakan pada peta",
    href: "/pencarian",
  },
  {
    id: "kw-456",
    category: "Pengetahuan",
    title: "Mengenal data KW 4, KW 5, dan KW 6",
    summary: "Fokus SIMPATI adalah meningkatkan kualitas data bidang tanah bersertipikat yang belum terpetakan atau belum valid.",
    image: "/informasi/mengenal-kw.webp",
    imageAlt: "Petugas menjelaskan perbedaan data KW 4, KW 5, dan KW 6 kepada warga",
    href: "/#inovasi",
  },
  {
    id: "tahapan",
    category: "Program",
    title: "Tahapan pemetaan partisipatif",
    summary: "Sosialisasi dan pelibatan masyarakat, pengumpulan data lapangan, pengolahan peta, hingga validasi dan publikasi data.",
    image: "/informasi/tahapan-pemetaan.webp",
    imageAlt: "Empat tahapan pemetaan partisipatif SIMPATI Bitung",
    href: "/#alur",
  },
  {
    id: "layanan-kantah",
    category: "Kontak",
    title: "Layanan Kantor Pertanahan Kota Bitung",
    summary: "Pelayanan informasi, permohonan sertipikat, pemetaan bidang tanah, dan layanan lainnya. Lihat jam pelayanan dan kontak.",
    image: "/informasi/layanan-kantah.webp",
    imageAlt: "Petugas melayani warga di Kantor Pertanahan Kota Bitung",
    href: "/#hubungi-kami",
  },
];
