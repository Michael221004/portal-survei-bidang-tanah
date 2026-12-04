import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clock3, Facebook, Instagram, Mail, MapPin, Phone, Music2, Youtube } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";
import VisitorTracker from "@/components/VisitorTracker";
import InformasiCarousel from "@/components/InformasiCarousel";
import { informasiItems } from "@/lib/informasi";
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
    label: "Identifikasi",
    title: "Klasterisasi data pertanahan KW 4, KW 5, dan KW 6",
    description:
      "Identifikasi, inventarisasi, dan pengelompokan hasil ekstraksi basis data Kualitas Data KW 4, 5, dan 6 dari sistem Komputerisasi Kantor Pertanahan (KKP). Data disusun menurut wilayah dan potensi penyelesaian untuk menentukan prioritas penanganan.",
    result: "Dari data yang tersebar menjadi daftar prioritas yang terarah.",
  },
  {
    number: "02",
    label: "Kolaborasi",
    title: "Kolaborasi Kantor Pertanahan, perangkat kelurahan, dan masyarakat",
    description:
      "Transformasi berbagi basis data melalui E-Form SIMPATI BITUNG, Barcode/QR Code, Google Spreadsheets, dan WhatsApp, agar pertukaran informasi antarpihak berlangsung lebih cepat, transparan, dan akuntabel.",
    result: "Satu alur koordinasi bagi para pihak yang terlibat.",
  },
  {
    number: "03",
    label: "Pemutakhiran data",
    title: "Pemetaan partisipatif dan tindak lanjut Daftar K4.2",
    description:
      "Optimalisasi data tekstual dan spasial dengan pendampingan masyarakat dan perangkat kelurahan, disertai validasi. Data yang belum dapat dipetakan atau belum memenuhi kriteria validasi ditindaklanjuti melalui Daftar K4.2 bersama pemerintah setempat.",
    result: "Pengetahuan lokasi dari masyarakat menjadi bagian proses validasi.",
  },
] as const;

const tools = [
  ["E-Form SIMPATI BITUNG", "Pengumpulan informasi bidang tanah secara digital."],
  ["Barcode / QR Code", "Akses cepat menuju kanal informasi dan formulir."],
  ["Google Spreadsheets", "Berbagi basis data dan pemantauan capaian kegiatan."],
  ["WhatsApp", "Koordinasi, sosialisasi, dan komunikasi antarpihak."],
] as const;

const milestones = [
  ["01", "Persiapan dan klasterisasi", "Minggu 1–2", "Koordinasi, pembentukan tim efektif, serta ekstraksi dan klasterisasi data KW 456 per kelurahan."],
  ["02", "Pembangunan platform digital", "Minggu 3–4", "Perancangan E-Form, Barcode/QR, Google Spreadsheets, WhatsApp, dan uji alur berbagi data."],
  ["03", "Pelatihan dan sosialisasi", "Minggu 5", "Pelatihan internal dan sosialisasi kepada kelurahan, perangkat lingkungan, tokoh, serta masyarakat."],
  ["04", "Pemetaan partisipatif", "Minggu 6–7", "Pengumpulan informasi dan optimalisasi data tekstual maupun spasial dengan pendampingan."],
  ["05", "Tindak lanjut Daftar K4.2", "Minggu 8", "Identifikasi data belum valid dan pembahasan penanganan bersama pemerintah setempat."],
  ["06", "Monitoring dan evaluasi", "Pasca-implementasi", "Pemantauan capaian, evaluasi, survei kepuasan, dan penyusunan laporan."],
] as const;

const benefits = [
  ["01", "Kepastian letak dan batas", "Membantu masyarakat memperoleh kepastian posisi spasial bidang tanah serta mengurangi potensi sengketa dan konflik batas."],
  ["02", "Efisiensi dan akurasi data", "Mendukung perbaikan posisi, mengurangi tumpang tindih, dan mengoptimalkan waktu pencarian lokasi oleh petugas."],
  ["03", "Dukungan Kota Lengkap dan layanan elektronik", "Mendorong peningkatan kualitas data KW 4, 5, dan 6, integrasi data, serta tata kelola pemerintahan berbasis data."],
] as const;

export default async function Home() {
  const stats = await getStats();

  return (
    <>
      <VisitorTracker />
      <PublicNavbar />
      <main className="simpati-home">
        <div className="institution-strip">
          <div className="container institution-inner">
            <span>Kantor Pertanahan Kota Bitung</span>
            <span>Aksi Perubahan · Transformasi Pelayanan Pertanahan</span>
          </div>
        </div>

        <section className="home-hero" id="beranda">
          <div className="container home-hero-grid">
            <div className="home-hero-copy">
              <p className="hero-overline">Inovasi Pelayanan Pertanahan Kota Bitung</p>
              <h1>Data pertanahan yang lebih terhubung. Pemetaan yang lebih partisipatif.</h1>
              <p className="hero-lead">
                <strong>SIMPATI BITUNG</strong> — Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung — merupakan upaya percepatan pemetaan bidang tanah terdaftar yang belum terpetakan melalui kolaborasi Kantor Pertanahan, pemerintah kelurahan, dan masyarakat dengan dukungan platform digital.
              </p>
              <div className="hero-links">
                <Link href="/form" className="hero-primary-link">Sampaikan informasi bidang <ArrowUpRight size={17} /></Link>
                <a href="#inovasi" className="hero-text-link">Jelajahi inovasi <ArrowDownRight size={16} /></a>
              </div>
            </div>
            <aside className="hero-focus" aria-label="Fokus program">
              <p className="hero-focus-label">Fokus program</p>
              <p className="hero-focus-key">KW 4 · 5 · 6</p>
              <p className="hero-focus-text">Percepatan peningkatan kualitas data bidang tanah bersertipikat yang belum terpetakan atau belum valid pada sistem pertanahan.</p>
            </aside>
          </div>
          <nav className="hero-index" aria-label="Tiga kelompok inovasi">
            <div className="container hero-index-inner">
              <a href="#inovasi-01"><b>01</b> Identifikasi</a>
              <a href="#inovasi-02"><b>02</b> Kolaborasi</a>
              <a href="#inovasi-03"><b>03</b> Pemutakhiran data</a>
            </div>
          </nav>
        </section>

        <section className="home-section section-warm info-section" id="informasi">
          <div className="container">
            <div className="info-head">
              <div>
                <span className="info-kicker">Informasi</span>
                <h2>Informasi dan berita SIMPATI</h2>
                <p>Panduan layanan dan informasi terbaru seputar pemetaan bidang tanah di Kota Bitung. Geser ke samping untuk melihat lainnya.</p>
              </div>
              <Link href="/pencarian" className="text-link">Cari bidang tanah <ArrowUpRight size={16} /></Link>
            </div>
            <InformasiCarousel items={[...informasiItems]} />
          </div>
        </section>

        <section className="home-section section-paper" id="tentang">
          <div className="container split">
            <div className="split-head">
              <h2>Latar belakang dan arah perubahan</h2>
              <figure className="about-figure">
                <img src="/kantah-simpati.webp" alt="SIMPATI adalah program layanan dari Kantor Pertanahan Kota Bitung" width={1200} height={1152} loading="lazy" decoding="async" />
              </figure>
            </div>
            <div className="split-body">
              <p className="lead-text">
                SIMPATI BITUNG mendorong pergeseran dari proses yang internal-sentris menuju pemutakhiran data pertanahan yang kolaboratif, berbasis data, dan melibatkan masyarakat serta perangkat kelurahan.
              </p>
              <p>
                Fokusnya adalah percepatan penanganan sertipikat yang belum terpetakan, khususnya data berkualitas KW 4, KW 5, dan KW 6 di Kantor Pertanahan Kota Bitung. Pelaksanaan dibagi menjadi tiga kelompok kerja yang saling menguatkan, dijelaskan pada bagian berikut.
              </p>
            </div>
          </div>
        </section>

        <section className="home-section section-warm" id="inovasi">
          <div className="container split">
            <div className="split-head">
              <h2>Terobosan dan inovasi utama</h2>
              <p>Tiga kelompok kerja yang menghubungkan penataan data, pemanfaatan teknologi, dan keterlibatan masyarakat.</p>
            </div>
            <div className="split-body">
              <ol className="innovation-list">
                {innovations.map((item) => (
                  <li className="innovation-item" id={`inovasi-${item.number}`} key={item.number}>
                    <span className="innovation-number" aria-hidden="true">{item.number}</span>
                    <div className="innovation-copy">
                      <p className="innovation-label">{item.label}</p>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <p className="innovation-result">{item.result}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="home-section section-paper" id="platform">
          <div className="container split">
            <div className="split-head">
              <h2>Teknologi sebagai penghubung, bukan penghalang</h2>
              <p>Platform berbagi data dirancang untuk mempermudah akses dan koordinasi para pemangku kepentingan tanpa harus selalu datang ke Kantor Pertanahan, dengan tetap berpedoman pada ketentuan akses informasi publik.</p>
              <Link href="/form" className="text-link">Buka Formulir SIMPATI <ArrowUpRight size={16} /></Link>
            </div>
            <div className="split-body">
              <dl className="tool-list">
                {tools.map(([name, text]) => (
                  <div className="tool-row" key={name}>
                    <dt>{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="home-section section-warm" id="alur">
          <div className="container split">
            <div className="split-head">
              <h2>Dari persiapan hingga evaluasi</h2>
              <p>Tahapan pelaksanaan disusun bertahap agar proses dapat dipantau dan ditindaklanjuti.</p>
            </div>
            <div className="split-body">
              <ol className="milestone-list">
                {milestones.map(([number, title, time, description]) => (
                  <li className="milestone-row" key={number}>
                    <span className="milestone-number" aria-hidden="true">{number}</span>
                    <div className="milestone-title"><h3>{title}</h3><span>{time}</span></div>
                    <p>{description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="home-section section-paper section-benefit" id="manfaat">
          <div className="container split">
            <div className="split-head">
              <h2>Manfaat yang dituju</h2>
              <p>Manfaat aksi perubahan diarahkan pada kepastian, efisiensi, dan integrasi layanan pertanahan.</p>
            </div>
            <div className="split-body">
              <ol className="benefit-list">
                {benefits.map(([number, title, text]) => (
                  <li className="benefit-row" key={number}>
                    <span className="benefit-number" aria-hidden="true">{number}</span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="home-section section-warm" id="statistik">
          <div className="container split">
            <div className="split-head">
              <h2>Aktivitas portal</h2>
              <p>Angka berikut merupakan aktivitas pada portal SIMPATI, bukan jumlah bidang tanah yang telah tervalidasi atau terpetakan.</p>
            </div>
            <div className="split-body">
              <dl className="portal-metrics">
                <div><dt>Kunjungan portal</dt><dd>{stats.visitors.toLocaleString("id-ID")}</dd><small>Total kunjungan yang tercatat</small></div>
                <div><dt>Formulir masuk</dt><dd>{stats.submissions.toLocaleString("id-ID")}</dd><small>Pengiriman formulir melalui portal</small></div>
              </dl>
            </div>
          </div>
        </section>

        <section className="home-section section-paper contact-section" id="hubungi-kami">
          <div className="container split">
            <div className="split-head">
              <h2>Hubungi Kami</h2>
              <p>Untuk informasi dan kebutuhan pelayanan pertanahan, silakan menghubungi Kantor Pertanahan Kota Bitung melalui kanal berikut.</p>
            </div>
            <div className="split-body contact-content">
              <div className="contact-hours">
                <div className="contact-icon"><Clock3 size={21} /></div>
                <div><h3>Jam Pelayanan</h3><p>Senin–Jumat: 08.00–16.00 WITA</p><p><strong>PELATARAN</strong> · Sabtu: 09.00–14.00 WITA</p></div>
              </div>
              <div className="contact-details">
                <a className="contact-detail" href="tel:+6282114973779"><span className="contact-icon"><Phone size={20} /></span><span><b>Telepon</b><small>0821-1497-3779</small></span></a>
                <a className="contact-detail" href="mailto:kot-bitung@atrbpn.go.id"><span className="contact-icon"><Mail size={20} /></span><span><b>Email</b><small>kot-bitung@atrbpn.go.id</small></span></a>
                <div className="contact-detail"><span className="contact-icon"><MapPin size={20} /></span><span><b>Alamat</b><small>Jln. Stadion Dua Sudara, Kota Bitung</small></span></div>
              </div>
              <div className="contact-social-block">
                <h3>Media Sosial Kantah Kota Bitung</h3>
                <div className="contact-socials">
                  <a href="https://www.instagram.com/kantahkotbitung/" target="_blank" rel="noreferrer"><Instagram size={18} /> Instagram <span>@kantahkotbitung</span></a>
                  <a href="https://www.tiktok.com/@kantahkotbitung" target="_blank" rel="noreferrer"><Music2 size={18} /> TikTok <span>@kantahkotbitung</span></a>
                  <a href="https://x.com/kantahkotbitung" target="_blank" rel="noreferrer"><span className="social-x-mark">𝕏</span> X <span>@kantahkotbitung</span></a>
                  <a href="https://www.facebook.com/atrbpnbitung" target="_blank" rel="noreferrer"><Facebook size={18} /> Facebook <span>atrbpnbitung</span></a>
                  <a href="https://www.youtube.com/results?search_query=Kantah+Bitung" target="_blank" rel="noreferrer"><Youtube size={18} /> YouTube <span>Kantah Bitung</span></a>
                </div>
                <p className="contact-note">Tautan YouTube membuka hasil pencarian kanal “Kantah Bitung”.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="closing-band">
          <div className="container closing-inner">
            <h2>Kenali lokasi. Lengkapi informasi. Dukung pemetaan partisipatif.</h2>
            <Link href="/form" className="closing-button">Formulir SIMPATI <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>

      <footer className="institution-footer">
        <div className="container footer-main">
          <div className="footer-identity">
            <span className="footer-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" width={44} height={44} /></span>
            <div><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></div>
          </div>
          <div className="footer-links"><Link href="/form">Formulir SIMPATI</Link><Link href="/pencarian">Pencarian bidang</Link><Link href="/admin">Akses administrator</Link><a href="#hubungi-kami">Hubungi Kami</a></div>
        </div>
        <div className="container footer-legal"><span>Portal informasi dan pendataan survei bidang tanah.</span><span>© {new Date().getFullYear()} SIMPATI BITUNG</span></div>
      </footer>
    </>
  );
}
