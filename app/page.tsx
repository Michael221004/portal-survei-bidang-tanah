import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileSpreadsheet,
  Layers3,
  MapPinned,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Users,
  Workflow,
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
    icon: Layers3,
    title: "Klasterisasi Data KW 4, 5, dan 6",
    description:
      "Melakukan identifikasi, inventarisasi, dan pengelompokan hasil ekstraksi basis data kualitas data KW 4, KW 5, dan KW 6 dari Sistem Komputerisasi Kantor Pertanahan (KKP), berdasarkan wilayah dan potensi penyelesaian.",
    points: ["Inventarisasi data bidang tanah", "Pengelompokan berdasarkan kelurahan", "Penentuan prioritas penanganan"],
  },
  {
    number: "02",
    icon: Workflow,
    title: "Platform Digital Berbagi Data",
    description:
      "Membangun transformasi berbagi basis data melalui E-Form SIMPATI BITUNG, Barcode/QR Code, Google Spreadsheets, dan WhatsApp untuk mendukung koordinasi serta pertukaran informasi.",
    points: ["E-Form dan Barcode/QR Code", "Google Spreadsheets", "Koordinasi dan notifikasi WhatsApp"],
  },
  {
    number: "03",
    icon: MapPinned,
    title: "Pemetaan Partisipatif dan Tindak Lanjut",
    description:
      "Mengoptimalkan data tekstual dan spasial dengan pendampingan masyarakat serta perangkat kelurahan, kemudian mempercepat tindak lanjut data yang belum terpetakan atau belum valid melalui Daftar K4.2 sesuai kesepakatan dan ketentuan.",
    points: ["Pendampingan penunjukan lokasi dan batas bidang", "Optimalisasi serta validasi data", "Tindak lanjut Daftar K4.2"],
  },
];

const stages = [
  {
    number: "01",
    title: "Klasterisasi data",
    description: "Ekstraksi, identifikasi, inventarisasi, dan pengelompokan basis data KW 4, 5, dan 6.",
  },
  {
    number: "02",
    title: "Pembangunan platform digital",
    description: "Perancangan dan uji coba E-Form, Barcode/QR Code, Google Spreadsheets, serta WhatsApp.",
  },
  {
    number: "03",
    title: "Pelatihan dan sosialisasi",
    description: "Penguatan kapasitas internal dan sosialisasi kepada pemangku kepentingan serta pemerintah kelurahan.",
  },
  {
    number: "04",
    title: "Pemetaan partisipatif",
    description: "Pengumpulan informasi lapangan, pendampingan masyarakat, optimalisasi data tekstual dan spasial, serta validasi.",
  },
  {
    number: "05",
    title: "Tindak lanjut Daftar K4.2",
    description: "Identifikasi data belum valid, pembahasan dengan pemerintah setempat, dan tindak lanjut sesuai ketentuan.",
  },
  {
    number: "06",
    title: "Monitoring dan evaluasi",
    description: "Pemantauan capaian, evaluasi, survei kepuasan, dan penyusunan laporan kegiatan.",
  },
];

export default async function Home() {
  const stats = await getStats();

  return (
    <>
      <VisitorTracker />
      <PublicNavbar />
      <main>
        <section className="hero hero-restyled" id="beranda">
          <div className="container hero-restyled-inner">
            <div className="hero-copy hero-copy-restyled">
              <span className="eyebrow"><MapPinned size={14} /> INOVASI PELAYANAN PERTANAHAN · KOTA BITUNG</span>
              <p className="hero-overline">SINERGI MASYARAKAT UNTUK PEMETAAN PARTISIPATIF</p>
              <h1>SIMPATI <span>BITUNG</span></h1>
              <h2>Kolaborasi untuk percepatan peningkatan kualitas data pertanahan.</h2>
              <p>
                Inovasi tata kelola pemutakhiran kualitas data pertanahan KW 4, KW 5,
                dan KW 6 melalui kolaborasi Kantor Pertanahan Kota Bitung,
                pemerintah kelurahan, dan masyarakat dengan dukungan platform
                digital serta pendekatan pemetaan partisipatif.
              </p>
              <div className="hero-actions">
                <Link className="btn" href="#inovasi">Jelajahi Inovasi <ArrowRight size={17} /></Link>
                <Link className="btn secondary" href="/form">Isi Formulir Partisipasi</Link>
              </div>
              <div className="hero-note"><ShieldCheck size={16} /> Melayani · Profesional · Terpercaya</div>
            </div>

            <aside className="hero-principles" aria-label="Fokus SIMPATI BITUNG">
              <div className="hero-principles-heading">
                <span className="principle-symbol"><BadgeCheck size={22} /></span>
                <div><small>FOKUS UTAMA</small><strong>Peningkatan kualitas data pertanahan</strong></div>
              </div>
              <div className="hero-principle-item">
                <span>01</span><p>Percepatan pemutakhiran data bidang tanah KW 4, KW 5, dan KW 6.</p>
              </div>
              <div className="hero-principle-item">
                <span>02</span><p>Kolaborasi petugas, pemerintah kelurahan, dan masyarakat.</p>
              </div>
              <div className="hero-principle-item">
                <span>03</span><p>Pemanfaatan teknologi digital dan pemetaan partisipatif.</p>
              </div>
            </aside>
          </div>
          <div className="hero-bottom-line" />
        </section>

        <section className="section about-restyled" id="tentang">
          <div className="container">
            <div className="section-head section-head-left">
              <span className="section-kicker">TENTANG SIMPATI BITUNG</span>
              <h2>Dari pendataan internal menuju pemetaan yang kolaboratif.</h2>
              <p>
                SIMPATI BITUNG merupakan inovasi tata kelola percepatan peningkatan
                kualitas data pertanahan KW 4, KW 5, dan KW 6. Pendekatan ini
                menggabungkan pemanfaatan platform digital dengan keterlibatan
                masyarakat dan perangkat kelurahan untuk membantu identifikasi,
                validasi, dan percepatan pemetaan bidang tanah.
              </p>
            </div>
            <div className="about-facts">
              <article><span className="fact-icon"><Users size={20} /></span><strong>Kolaboratif</strong><p>Kantor Pertanahan, pemerintah kelurahan, dan masyarakat bekerja bersama.</p></article>
              <article><span className="fact-icon"><Database size={20} /></span><strong>Berbasis data</strong><p>Klasterisasi hasil ekstraksi basis data KW 456 dari sistem KKP.</p></article>
              <article><span className="fact-icon"><ShieldCheck size={20} /></span><strong>Akuntabel</strong><p>Proses penanganan, validasi, dan monitoring dilakukan lebih terarah serta terdokumentasi.</p></article>
            </div>
          </div>
        </section>

        <section className="section innovation-section" id="inovasi">
          <div className="container">
            <div className="section-head">
              <span className="section-kicker">TIGA INOVASI UTAMA</span>
              <h2>Terobosan SIMPATI BITUNG</h2>
              <p>
                Tiga kelompok inovasi ini merangkum lima komponen operasional
                dalam aksi perubahan SIMPATI BITUNG.
              </p>
            </div>
            <div className="innovation-grid">
              {innovations.map((item) => {
                const Icon = item.icon;
                return (
                  <article className="innovation-card" key={item.number}>
                    <div className="innovation-card-top">
                      <span className="innovation-number">{item.number}</span>
                      <span className="innovation-icon"><Icon size={22} /></span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <ul>{item.points.map((point) => <li key={point}><CheckCircle2 size={15} />{point}</li>)}</ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section digital-section" id="platform">
          <div className="container digital-layout">
            <div>
              <span className="section-kicker">DUKUNGAN TEKNOLOGI</span>
              <h2>Berbagi informasi melalui kanal yang mudah diakses.</h2>
              <p className="section-description">
                Platform digital dirancang untuk membantu pengumpulan dan
                pertukaran data, koordinasi pemangku kepentingan, serta
                pemantauan pelaksanaan kegiatan.
              </p>
            </div>
            <div className="digital-tools">
              <div><span><ClipboardList size={19} /></span><strong>E-Form SIMPATI BITUNG</strong><small>Pengumpulan informasi bidang tanah</small></div>
              <div><span><QrCode size={19} /></span><strong>Barcode / QR Code</strong><small>Akses formulir dan informasi kegiatan</small></div>
              <div><span><FileSpreadsheet size={19} /></span><strong>Google Spreadsheets</strong><small>Berbagi dan memantau basis data</small></div>
              <div><span><MessageCircle size={19} /></span><strong>WhatsApp</strong><small>Koordinasi, komunikasi, dan notifikasi</small></div>
            </div>
          </div>
        </section>

        <section className="section stages-section" id="alur">
          <div className="container">
            <div className="section-head">
              <span className="section-kicker">TAHAPAN PELAKSANAAN</span>
              <h2>Alur kegiatan SIMPATI BITUNG</h2>
              <p>Pelaksanaan dilakukan bertahap mulai dari klasterisasi hingga monitoring dan evaluasi.</p>
            </div>
            <div className="stages-grid">
              {stages.map((stage) => (
                <article className="stage-card" key={stage.number}>
                  <span>{stage.number}</span>
                  <div><h3>{stage.title}</h3><p>{stage.description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section benefits-section" id="manfaat">
          <div className="container">
            <div className="section-head">
              <span className="section-kicker">MANFAAT YANG DIHARAPKAN</span>
              <h2>Data lebih berkualitas, proses lebih terarah.</h2>
              <p>Manfaat yang dituju dalam dokumen aksi perubahan SIMPATI BITUNG.</p>
            </div>
            <div className="benefit-grid">
              <article><span>01</span><h3>Kepastian letak dan batas</h3><p>Mendukung masyarakat memperoleh kepastian posisi spasial bidang tanah serta mengurangi potensi sengketa batas.</p></article>
              <article><span>02</span><h3>Efisiensi dan akurasi</h3><p>Meningkatkan akurasi data spasial, mempercepat validasi lapangan, dan mengoptimalkan sumber daya pelaksana.</p></article>
              <article><span>03</span><h3>Dukungan Kota Lengkap</h3><p>Mendukung peningkatan kualitas data pertanahan dan penguatan layanan pertanahan berbasis elektronik.</p></article>
            </div>
          </div>
        </section>

        <section className="section section-soft stats-section" id="statistik">
          <div className="container">
            <div className="section-head">
              <span className="section-kicker">STATISTIK PORTAL</span>
              <h2>Aktivitas partisipasi melalui SIMPATI</h2>
              <p>Angka berikut merupakan aktivitas yang tercatat pada portal, bukan jumlah bidang tanah yang telah tervalidasi atau terpetakan.</p>
            </div>
            <div className="stats stats-restyled">
              <div className="stat"><div className="stat-icon blue"><BarChart3 size={20} /></div><strong>{stats.visitors.toLocaleString("id-ID")}</strong><span>Pengunjung tercatat</span></div>
              <div className="stat"><div className="stat-icon green"><ClipboardCheck size={20} /></div><strong>{stats.submissions.toLocaleString("id-ID")}</strong><span>Formulir terkirim</span></div>
              <div className="stat"><div className="stat-icon amber"><FileSpreadsheet size={20} /></div><strong>{stats.submissions.toLocaleString("id-ID")}</strong><span>Data masuk untuk ditinjau</span></div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container"><div className="cta cta-restyled">
            <div><span className="cta-kicker">SINERGI UNTUK KOTA BITUNG</span><h2>Partisipasi masyarakat mendukung pemetaan yang lebih baik.</h2><p>Gunakan formulir SIMPATI untuk menyampaikan informasi bidang tanah sesuai pengetahuan dan kewenangan Anda.</p></div>
            <Link className="btn cta-button" href="/form">Buka Formulir <ArrowRight size={17} /></Link>
          </div></div>
        </section>
      </main>
      <footer className="footer footer-restyled"><div className="container footer-inner"><div className="footer-brand"><span className="brandmark"><MapPinned size={19} /></span><span><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></span></div><span>© {new Date().getFullYear()} SIMPATI BITUNG</span><Link href="/admin">Akses Administrator</Link></div></footer>
    </>
  );
}
