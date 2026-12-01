import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  FileSpreadsheet,
  MapPinned,
  Network,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";
import VisitorTracker from "@/components/VisitorTracker";
import { isConfigured, supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getStats() {
  if (!isConfigured) return { visitors: 0, submissions: 0 };
  const { data, error } = await supabase.rpc("public_survey_stats");
  if (error || !data?.[0]) return { visitors: 0, submissions: 0 };
  return {
    visitors: Number(data[0].visitor_count || 0),
    submissions: Number(data[0].submission_count || 0),
  };
}

const innovations = [
  {
    number: "01",
    label: "PENATAAN DATA AWAL",
    title: "Klasterisasi bidang tanah KW 4, 5, dan 6",
    description:
      "Identifikasi, inventarisasi, dan pengelompokan hasil ekstraksi basis data Kualitas Data KW 4, 5, dan 6 dari sistem Komputerisasi Kantor Pertanahan (KKP), disusun menurut wilayah dan potensi penyelesaian.",
    detail: "Dari data tersebar menjadi daftar prioritas yang terarah.",
    icon: ClipboardList,
  },
  {
    number: "02",
    label: "AKSES DAN KOORDINASI DIGITAL",
    title: "Platform digital berbagi data",
    description:
      "Transformasi berbagi basis data melalui E-Form SIMPATI BITUNG, Barcode/QR Code, Google Spreadsheets, dan WhatsApp agar pertukaran informasi antarpihak berlangsung lebih cepat, transparan, dan akuntabel.",
    detail: "Satu alur koordinasi untuk para pihak yang terlibat.",
    icon: Network,
  },
  {
    number: "03",
    label: "VALIDASI BERBASIS PARTISIPASI",
    title: "Pemetaan partisipatif dan tindak lanjut data",
    description:
      "Optimalisasi data tekstual dan spasial dengan pendampingan masyarakat serta perangkat kelurahan. Data yang belum dapat dipetakan atau belum memenuhi kriteria validasi ditindaklanjuti melalui Daftar K4.2 bersama pemerintah setempat.",
    detail: "Pengetahuan lokasi dari masyarakat menjadi bagian proses validasi.",
    icon: MapPinned,
  },
];

const milestones = [
  ["01", "Persiapan dan klasterisasi", "Minggu 1–2", "Koordinasi, pembentukan tim efektif, serta ekstraksi dan klasterisasi data KW 456 per kelurahan."],
  ["02", "Pembangunan platform digital", "Minggu 3–4", "Perancangan E-Form, Barcode/QR, Google Spreadsheets, WhatsApp, dan uji alur berbagi data."],
  ["03", "Pelatihan dan sosialisasi", "Minggu 5", "Pelatihan internal dan sosialisasi kepada kelurahan, perangkat lingkungan, tokoh, serta masyarakat."],
  ["04", "Pemetaan partisipatif", "Minggu 6–7", "Pengumpulan informasi dan optimalisasi data tekstual maupun spasial dengan pendampingan."],
  ["05", "Tindak lanjut Daftar K4.2", "Minggu 8", "Identifikasi data belum valid dan pembahasan penanganan bersama pemerintah setempat."],
  ["06", "Monitoring dan evaluasi", "Pasca-implementasi", "Pemantauan capaian, evaluasi, survei kepuasan, dan penyusunan laporan."],
] as const;

export default async function Home() {
  const stats = await getStats();

  return (
    <>
      <VisitorTracker />
      <PublicNavbar />
      <main className="simpati-home">
        <section className="institution-strip">
          <div className="container institution-inner">
            <span>KANTOR PERTANAHAN KOTA BITUNG</span>
            <span className="institution-rule" />
            <span>AKSI PERUBAHAN · TRANSFORMASI PELAYANAN PERTANAHAN</span>
          </div>
        </section>

        <section className="editorial-hero" id="beranda">
          <div className="container editorial-hero-grid">
            <div className="hero-main-copy">
              <p className="hero-overline"><span /> INOVASI PELAYANAN PERTANAHAN KOTA BITUNG</p>
              <h1>Data pertanahan yang lebih <em>terhubung.</em><br />Pemetaan yang lebih <em>partisipatif.</em></h1>
              <p className="hero-lead">
                <strong>SIMPATI BITUNG</strong> — Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung — merupakan upaya percepatan pemetaan bidang tanah terdaftar yang belum terpetakan melalui kolaborasi Kantor Pertanahan, pemerintah kelurahan, dan masyarakat dengan dukungan platform digital.
              </p>
              <div className="hero-links">
                <Link href="/form" className="editorial-primary-link">Sampaikan informasi bidang <ArrowUpRight size={17} /></Link>
                <a href="#inovasi" className="editorial-text-link">Jelajahi inovasi <ArrowDownRight size={16} /></a>
              </div>
            </div>
            <aside className="hero-side-note">
              <div className="side-note-top"><span>FOKUS PROGRAM</span><span>01 / 03</span></div>
              <div className="side-note-key">KW<br /><b>4 · 5 · 6</b></div>
              <p>Percepatan peningkatan kualitas data bidang tanah bersertipikat yang belum terpetakan atau belum valid pada sistem pertanahan.</p>
              <div className="side-note-bottom"><ShieldCheck size={16} /><span>Kolaboratif · Digital · Terukur</span></div>
            </aside>
          </div>
          <div className="hero-bottom-line">
            <div className="container hero-bottom-inner">
              <span>01 — IDENTIFIKASI</span><span>02 — KOLABORASI</span><span>03 — PEMUTAKHIRAN DATA</span>
            </div>
          </div>
        </section>

        <section className="intro-band" id="tentang">
          <div className="container">
            <div className="intro-section-heading">
              <div>
                <span className="section-overline">LATAR BELAKANG DAN ARAH PERUBAHAN</span>
                <h2>Menghubungkan tiga bagian kerja yang saling menguatkan.</h2>
              </div>
              <p>
                SIMPATI BITUNG mendorong pergeseran dari proses yang internal-sentris
                menuju pemutakhiran data pertanahan yang kolaboratif, berbasis data,
                dan melibatkan masyarakat serta perangkat kelurahan.
              </p>
            </div>
            <div className="change-sequence">
              <article className="change-step">
                <div className="change-step-top"><span>01</span><small>IDENTIFIKASI</small></div>
                <h3>Menata data KW 4, 5, dan 6</h3>
                <p>Mengidentifikasi dan mengelompokkan bidang tanah bersertipikat yang belum terpetakan berdasarkan data KKP dan wilayah kelurahan, sehingga prioritas penanganan lebih jelas.</p>
              </article>
              <article className="change-step">
                <div className="change-step-top"><span>02</span><small>KOLABORASI</small></div>
                <h3>Membuka jalur berbagi informasi</h3>
                <p>Menghubungkan Kantor Pertanahan, pemerintah kelurahan, dan masyarakat melalui E-Form, Barcode/QR Code, Google Spreadsheets, serta WhatsApp.</p>
              </article>
              <article className="change-step">
                <div className="change-step-top"><span>03</span><small>PEMUTAKHIRAN DATA</small></div>
                <h3>Mengoptimalkan data tekstual dan spasial</h3>
                <p>Menggunakan informasi lokasi dan batas dari masyarakat untuk mendukung pemetaan partisipatif, validasi, integrasi data, serta tindak lanjut Daftar K4.2 sesuai ketentuan.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="innovation-section" id="inovasi">
          <div className="container">
            <div className="section-heading-row">
              <div><span className="section-overline">TEROBOSAN DAN INOVASI UTAMA</span><h2>Tiga pengungkit perubahan.</h2></div>
              <p>Rangkaian kerja yang menghubungkan penataan data, pemanfaatan teknologi, dan keterlibatan masyarakat.</p>
            </div>
            <div className="innovation-list">
              {innovations.map(({ number, label, title, description, detail, icon: Icon }) => (
                <article className="innovation-row" key={number}>
                  <div className="innovation-number">{number}</div>
                  <div className="innovation-icon"><Icon size={21} strokeWidth={1.7} /></div>
                  <div className="innovation-copy">
                    <span>{label}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <small><Check size={14} /> {detail}</small>
                  </div>
                  <div className="innovation-arrow"><ArrowUpRight size={21} /></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="platform-section" id="platform">
          <div className="container platform-grid">
            <div className="platform-heading">
              <span className="section-overline light">EKOSISTEM KERJA DIGITAL</span>
              <h2>Teknologi sebagai penghubung, bukan penghalang.</h2>
              <p>Platform berbagi data dirancang untuk mempermudah akses dan koordinasi para pemangku kepentingan tanpa harus selalu datang ke Kantor Pertanahan, dengan tetap berpedoman pada ketentuan akses informasi publik.</p>
              <Link href="/form" className="platform-link">Buka formulir partisipasi <ArrowUpRight size={17} /></Link>
            </div>
            <div className="platform-tools">
              <div className="platform-tool"><span className="tool-no">01</span><FileSpreadsheet size={20} /><div><strong>E-Form SIMPATI BITUNG</strong><small>Pengumpulan informasi bidang tanah secara digital.</small></div></div>
              <div className="platform-tool"><span className="tool-no">02</span><ScanLine size={20} /><div><strong>Barcode / QR Code</strong><small>Akses cepat menuju kanal informasi dan formulir.</small></div></div>
              <div className="platform-tool"><span className="tool-no">03</span><ClipboardList size={20} /><div><strong>Google Spreadsheets</strong><small>Berbagi basis data dan pemantauan capaian kegiatan.</small></div></div>
              <div className="platform-tool"><span className="tool-no">04</span><Network size={20} /><div><strong>WhatsApp</strong><small>Koordinasi, sosialisasi, dan komunikasi antarpihak.</small></div></div>
            </div>
          </div>
        </section>

        <section className="process-section" id="alur">
          <div className="container">
            <div className="section-heading-row process-heading">
              <div><span className="section-overline">TAHAPAN PELAKSANAAN</span><h2>Dari persiapan hingga evaluasi.</h2></div>
              <p>Milestone pelaksanaan disusun bertahap agar proses dapat dipantau dan ditindaklanjuti.</p>
            </div>
            <div className="milestone-list">
              {milestones.map(([number, title, time, description]) => (
                <article className="milestone-row" key={number}>
                  <span className="milestone-number">{number}</span>
                  <div className="milestone-title"><h3>{title}</h3><span>{time}</span></div>
                  <p>{description}</p>
                  <ArrowUpRight className="milestone-mark" size={17} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="benefit-section" id="manfaat">
          <div className="container benefit-grid">
            <div className="benefit-lead"><span className="section-overline light">MANFAAT YANG DITUJU</span><h2>Perbaikan data, penguatan layanan.</h2><p>Manfaat aksi perubahan diarahkan pada kepastian, efisiensi, dan integrasi layanan pertanahan.</p></div>
            <div className="benefit-items">
              <article><span>01</span><div><h3>Kepastian letak dan batas</h3><p>Membantu masyarakat memperoleh kepastian posisi spasial bidang tanah serta mengurangi potensi sengketa dan konflik batas.</p></div></article>
              <article><span>02</span><div><h3>Efisiensi dan akurasi data</h3><p>Mendukung perbaikan posisi, mengurangi tumpang tindih, dan mengoptimalkan waktu pencarian lokasi oleh petugas.</p></div></article>
              <article><span>03</span><div><h3>Dukungan Kota Lengkap dan layanan elektronik</h3><p>Mendorong peningkatan kualitas data KW 4, 5, dan 6, integrasi data, serta tata kelola pemerintahan berbasis data.</p></div></article>
            </div>
          </div>
        </section>

        <section className="stats-section" id="statistik">
          <div className="container stats-layout">
            <div><span className="section-overline">AKTIVITAS PORTAL</span><h2>Partisipasi yang tercatat.</h2><p>Angka berikut merupakan aktivitas pada portal SIMPATI, bukan jumlah bidang tanah yang telah tervalidasi atau terpetakan.</p></div>
            <div className="portal-metrics">
              <div><span>KUNJUNGAN PORTAL</span><strong>{stats.visitors.toLocaleString("id-ID")}</strong><small>Total kunjungan yang tercatat</small></div>
              <div><span>FORMULIR MASUK</span><strong>{stats.submissions.toLocaleString("id-ID")}</strong><small>Pengiriman formulir melalui portal</small></div>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="container closing-inner">
            <div><span className="section-overline light">SINERGI UNTUK KOTA BITUNG</span><h2>Kenali lokasi. Lengkapi informasi. Dukung pemetaan partisipatif.</h2></div>
            <Link href="/form" className="closing-button">Isi formulir <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>
      <footer className="institution-footer">
        <div className="container footer-main">
          <div className="footer-identity"><span className="footer-monogram">SB</span><div><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></div></div>
          <div className="footer-links"><Link href="/form">Formulir partisipasi</Link><Link href="/admin">Akses administrator</Link></div>
        </div>
        <div className="container footer-legal"><span>Portal informasi dan pendataan survei bidang tanah.</span><span>© {new Date().getFullYear()} SIMPATI BITUNG</span></div>
      </footer>
    </>
  );
}
