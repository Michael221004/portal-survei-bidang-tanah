import type { ReactNode } from "react";

/**
 * Ikon kustom SIMPATI. Digambar dengan sudut tegas (miter, ujung persegi)
 * agar senada dengan garis batas bidang di diagram beranda, bukan set ikon
 * bawaan perpustakaan. Tiap ikon punya makna di konten tempat ia dipakai:
 * formulir, bidang + pencarian, tabel KW, QR, spreadsheet, WhatsApp, dsb.
 */
function Svg({ children, size = 24 }: { children: ReactNode; size?: number }) {
  return (
    <svg className="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

type P = { size?: number };

/** Dokumen berlipat sudut dengan baris isian: Formulir SIMPATI. */
export const IconForm = (p: P) => <Svg {...p}><path d="M5 3h10l4 4v14H5z" /><path d="M15 3v4h4M8 12h8M8 16h5" /></Svg>;
/** Bidang tanah dengan kaca pembesar: pencarian bidang. */
export const IconParcelSearch = (p: P) => <Svg {...p}><path d="M3 6l7-2 5 3-1 4M3 6l2 9 5 3" /><circle cx="16" cy="16" r="4" /><path d="M19 19l3 3" /></Svg>;
/** Tabel dengan kepala kolom: rekapitulasi KW dan Google Spreadsheets. */
export const IconTable = (p: P) => <Svg {...p}><path d="M3 4h18v16H3zM3 9h18M3 14h18M9 4v16" /></Svg>;
/** Kamera: dokumentasi kegiatan. */
export const IconCamera = (p: P) => <Svg {...p}><path d="M3 7h5l2-3h4l2 3h5v13H3z" /><circle cx="12" cy="13" r="3.5" /></Svg>;
/** Tiga penanda sudut dan modul data: Barcode / QR Code. */
export const IconQr = (p: P) => <Svg {...p}><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM19 14v1M14 19h1M18 18h3v3h-3z" /></Svg>;
/** Balon percakapan: WhatsApp sebagai kanal koordinasi. */
export const IconChat = (p: P) => <Svg {...p}><path d="M4 4h16v12h-9l-5 4v-4H4z" /><path d="M8 9h8M8 12h5" /></Svg>;
/** Daftar centang: persiapan dan klasterisasi data. */
export const IconChecklist = (p: P) => <Svg {...p}><path d="M4 5h5v5H4zM4 14h5v5H4zM12 7.5h8M12 16.5h8" /><path d="M5 7.5l1.2 1.3L8 6.5" /></Svg>;
/** Layar dengan penyangga: platform digital. */
export const IconScreen = (p: P) => <Svg {...p}><path d="M3 4h18v12H3zM8 20h8M12 16v4" /></Svg>;
/** Dua orang: pelatihan dan sosialisasi. */
export const IconPeople = (p: P) => <Svg {...p}><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 5.2a3 3 0 0 1 0 5.6M18 13.5a5 5 0 0 1 3 4.5v2" /></Svg>;
/** Poligon bidang dengan titik batas: pemetaan partisipatif. */
export const IconParcel = (p: P) => <Svg {...p}><path d="M5 8l8-4 6 5-2 9-9 2-4-7z" /><path d="M4.2 7.2h1.6v1.6H4.2zM12.2 3.2h1.6v1.6h-1.6zM18.2 8.2h1.6v1.6h-1.6z" /></Svg>;
/** Panah melingkar: tindak lanjut dan penyelesaian data. */
export const IconSync = (p: P) => <Svg {...p}><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4" /></Svg>;
/** Grafik batang: monitoring dan evaluasi. */
export const IconChart = (p: P) => <Svg {...p}><path d="M4 4v16h16M8 16v-5M12 16V8M16 16v-3" /></Svg>;
/** Gagang telepon. */
export const IconPhone = (p: P) => <Svg {...p}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 12l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z" /></Svg>;
/** Amplop. */
export const IconMail = (p: P) => <Svg {...p}><path d="M3 5h18v14H3zM3 6l9 7 9-7" /></Svg>;
/** Penanda lokasi kantor. */
export const IconPin = (p: P) => <Svg {...p}><path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z" /><circle cx="12" cy="10" r="2.2" /></Svg>;
/** Jam: jam pelayanan. */
export const IconClock = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
/** Panah ke kanan: tautan dan kontrol geser. */
export const IconArrow = (p: P) => <Svg {...p}><path d="M4 12h15M13 6l6 6-6 6" /></Svg>;
