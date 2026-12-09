import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Clock3, FileText, Lightbulb, ListChecks, Newspaper, PhoneCall, Search, Images, Facebook, Instagram, Mail, MapPin, Phone, Music2, Youtube } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";
import VisitorTracker from "@/components/VisitorTracker";
import HomeMotion from "@/components/HomeMotion";
import InformasiCarousel from "@/components/InformasiCarousel";
import { informasiItems } from "@/lib/informasi";
import { isConfigured, supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getStats() {
  if (!isConfigured) {
    return { visitors: 0, submissions: 0, kw456: 0, totalParcels: 0, totalDistricts: 0 };
  }

  const [survey, stats] = await Promise.all([
    supabase.rpc("public_survey_stats"),
    // RPC ini hanya mengembalikan angka agregat. Tabel sumber spreadsheet
    // tetap tertutup dari akses publik oleh RLS.
    supabase.rpc("public_simpati_home_stats"),
  ]);

  const totals = stats.data?.[0];
  return {
    visitors: Number(survey.data?.[0]?.visitor_count || 0),
    submissions: Number(survey.data?.[0]?.submission_count || 0),
    totalParcels: stats.error ? 0 : Number(totals?.total_parcels || 0),
    kw456: stats.error ? 0 : Number(totals?.kw456 || 0),
    totalDistricts: stats.error ? 0 : Number(totals?.total_districts || 0),
  };
}

const innovations = [
  {
    number: "01",
    label: "Identifikasi",
    title: "Klasterisasi hasil ekstraksi basis data KW 456",
    description:
      "Identifikasi, inventarisasi, dan klasterisasi hasil ekstraksi basis data Kualitas Data (KW) 4, 5, dan 6 dari Sistem Komputerisasi Kantor Pertanahan (KKP), disusun menurut kelurahan dan potensi penyelesaian untuk menentukan prioritas penanganan.",
    result: "Hasilnya: daftar klaster prioritas KW 456.",
  },
  {
    number: "02",
    label: "Teknologi",
    title: "Platform digital berbagi data",
    description:
      "Transformasi berbagi basis data melalui E-Form SIMPATI BITUNG, Barcode/QR Code, Google Spreadsheets, dan WhatsApp, agar pertukaran data antarpihak berlangsung lebih cepat, transparan, dan akuntabel.",
    result: "Hasilnya: platform digital SIMPATI BITUNG.",
  },
  {
    number: "03",
    label: "Kapasitas",
    title: "Pelatihan internal dan sosialisasi",
    description:
      "Pelatihan internal bagi pegawai Kantor Pertanahan serta sosialisasi kepada pemerintah kelurahan, perangkat lingkungan, tokoh masyarakat, dan masyarakat pemegang hak atas tanah.",
    result: "Hasilnya: SDM dan pemangku kepentingan siap terlibat.",
  },
  {
    number: "04",
    label: "Partisipasi",
    title: "Pemetaan partisipatif",
    description:
      "Optimalisasi data tekstual dan spasial untuk percepatan pemetaan, dengan pendampingan masyarakat atau perangkat kelurahan yang menunjukkan letak dan batas bidang tanah.",
    result: "Hasilnya: bidang KW 456 ter-plotting dan tervalidasi.",
  },
  {
    number: "05",
    label: "Tindak lanjut",
    title: "Percepatan tindak lanjut dan penanganan data belum valid",
    description:
      "Akselerasi penyelesaian data hasil kegiatan SIMPATI BITUNG yang masih belum dapat dipetakan atau belum memenuhi kriteria validasi (Daftar K4.2) dan telah disepakati bersama pemerintah setempat, ditangani secara yuridis dan fisik melalui penonaktifan sementara pada Sistem KKP.",
    result: "Hasilnya: kepastian penanganan data yang tidak valid.",
  },
] as const;

const tools = [
  ["E-Form SIMPATI BITUNG", "Pengumpulan data bidang tanah secara digital, termasuk melengkapi data yuridis."],
  ["Barcode / QR Code", "Akses sederhana menuju E-Form dan panduan pengisian."],
  ["Google Spreadsheets", "Berbagi basis data dan dashboard pemantauan capaian KW 456 secara real-time."],
  ["WhatsApp", "Koordinasi, sosialisasi, notifikasi, dan jalur alternatif saat jaringan tidak stabil."],
] as const;

const milestones = [
  ["01", "Persiapan dan klasterisasi data", "Pembentukan Tim Efektif serta ekstraksi dan klasterisasi basis data KW 456 dari KKP berdasarkan kelurahan."],
  ["02", "Pembangunan platform digital", "Perancangan E-Form, Barcode/QR, Google Spreadsheets, dan WhatsApp, serta uji coba alur berbagi data dan notifikasi."],
  ["03", "Pelatihan internal dan sosialisasi", "Pelatihan internal pegawai dan sosialisasi kepada pemerintah kelurahan, perangkat lingkungan, tokoh masyarakat, serta masyarakat."],
  ["04", "Pemetaan partisipatif dan optimalisasi data", "Pengumpulan data lapangan melalui E-Form/QR, optimalisasi data tekstual dan spasial dengan pendampingan masyarakat/kelurahan, serta validasi dan integrasi ke basis data."],
  ["05", "Tindak lanjut Daftar K4.2", "Identifikasi data yang belum valid, pembahasan dan kesepakatan dengan pemerintah setempat, serta penonaktifan sementara pada KKP sesuai ketentuan."],
  ["06", "Monitoring, evaluasi, dan pelaporan", "Monitoring capaian melalui dashboard, evaluasi dan survei kepuasan, serta penyusunan laporan."],
] as const;

const targets = [
  ["Jangka pendek (0–2 bulan)", "Klasterisasi data KW 456 terlaksana, platform digital terbangun, pelatihan dan sosialisasi berjalan, data teroptimalkan melalui pemetaan partisipatif, serta tindak lanjut Daftar K4.2 terakselerasi."],
  ["Jangka menengah (sampai akhir 2026)", "Pelaksanaan terkendali melalui monitoring, ground check untuk bidang yang datanya tidak valid, hasil penanganan K4.2 terintegrasi ke peta pendaftaran dan KKP, serta kualitas data dan Indeks Kepuasan Masyarakat meningkat."],
  ["Jangka panjang (1–2 tahun)", "Terbentuknya early warning system, basis data geospasial pertanahan yang lengkap, akurat, dan mutakhir, serta layanan digital yang berkelanjutan menuju kebijakan Satu Peta (One Map Policy)."],
] as const;

const stakeholders = [
  ["Masyarakat (pemegang hak)", "Menunjukkan letak dan batas bidang tanah serta mengisi data melalui E-Form/QR."],
  ["Pemerintah kelurahan/kecamatan", "Menjadi saksi atau validator data dan fasilitator pemetaan partisipatif."],
  ["Pemerintah Kota Bitung/Diskominfo", "Memberikan dukungan kebijakan dan teknologi."],
  ["Tim Kantor Pertanahan", "Koordinator Survei dan Pemetaan (plotting dan validasi data spasial), Koordinator Penetapan Hak dan Pendaftaran (data yuridis dan Daftar K4.2), Tim IT/Admin (platform digital dan integrasi KKP), serta Layanan Pengaduan/CS (tindak lanjut masukan masyarakat)."],
] as const;

const benefits = [
  ["01", "Kepastian hukum dan kepercayaan publik", "Masyarakat memperoleh kepastian letak dan batas bidang tanah dalam peta digital, sehingga potensi sengketa dan konflik batas berkurang. Keterlibatan langsung masyarakat dan perangkat kelurahan menumbuhkan transparansi dan kepercayaan pada layanan pertanahan."],
  ["02", "Efisiensi operasional dan kualitas data", "Pemetaan partisipatif memperbaiki kesalahan posisi, tumpang tindih, dan ketidaksesuaian data, serta memangkas waktu pencarian lokasi bidang oleh petugas sehingga beban kerja lebih efisien dan terukur."],
  ["03", "Akselerasi Kota Lengkap dan layanan elektronik", "Peningkatan kualitas data KW 4, 5, dan 6 menyempurnakan capaian Kota Lengkap secara spasial, memudahkan integrasi data pertanahan dan pemerintah daerah (integrasi NIB-NOP), serta mendukung One Map Policy dan layanan pertanahan elektronik."],
] as const;

function makeKwFacts(stats: Awaited<ReturnType<typeof getStats>>) {
  return [
    [stats.kw456.toLocaleString("id-ID"), "Bidang berkategori KW 4, 5, dan 6", "Berdasarkan data yang tersimpan saat ini"],
    [stats.totalParcels.toLocaleString("id-ID"), "Total bidang dalam data SIMPATI", "Mengikuti data yang masuk dari spreadsheet dan pengelolaan admin"],
    [stats.totalDistricts.toLocaleString("id-ID"), "Total kecamatan terdata", "Kecamatan yang memiliki data bidang tanah di SIMPATI"],
  ] as const;
}

const portalMenu = [
  { href: "/form", icon: FileText, title: "Formulir SIMPATI", text: "Sampaikan informasi letak dan data bidang tanah." },
  { href: "/pencarian", icon: Search, title: "Pencarian Bidang", text: "Cari bidang tanah belum terpetakan dan unduh tabelnya." },
  { href: "/pencarian?tab=kw", icon: BarChart3, title: "Rekapitulasi KW", text: "Jumlah data KW 4, 5, dan 6 per kecamatan." },
  { href: "/testimoni", icon: Images, title: "Testimoni dan Dokumentasi", text: "Lihat dokumentasi kegiatan dan testimoni SIMPATI." },
  { href: "#informasi", icon: Newspaper, title: "Informasi dan Berita", text: "Panduan layanan dan informasi terbaru." },
  { href: "#tentang", icon: BookOpen, title: "Tentang SIMPATI", text: "Latar belakang, kondisi, dan arah perubahan." },
  { href: "#inovasi", icon: Lightbulb, title: "Terobosan dan Inovasi", text: "Lima komponen utama program." },
  { href: "#alur", icon: ListChecks, title: "Tahapan dan Target", text: "Alur pelaksanaan, target, dan manfaat." },
  { href: "#hubungi-kami", icon: PhoneCall, title: "Hubungi Kami", text: "Jam pelayanan, kontak, dan media sosial." },
] as const;

export default async function Home() {
  const stats = await getStats();
  const kwFacts = makeKwFacts(stats);

  return (
    <>
      <VisitorTracker />
      <HomeMotion />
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
                <strong>SIMPATI BITUNG</strong> (Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung) merupakan upaya percepatan pemetaan bidang tanah terdaftar yang belum terpetakan melalui kolaborasi Kantor Pertanahan, pemerintah kelurahan, dan masyarakat dengan dukungan platform digital.
              </p>
              <div className="hero-links">
                <Link href="/form" className="hero-primary-link">Sampaikan informasi bidang <ArrowUpRight size={17} /></Link>
                <a href="#inovasi" className="hero-text-link">Jelajahi inovasi <ArrowDownRight size={16} /></a>
              </div>
            </div>
            <div className="hero-side">
              <aside className="hero-focus" aria-label="Fokus program">
                <p className="hero-focus-label">Fokus program</p>
                <p className="hero-focus-key"><span>PEMUTAKHIRAN</span><span>DATA</span><span>PERTANAHAN</span></p>
                <p className="hero-focus-text">Peningkatan kualitas, kelengkapan, dan validitas data bidang tanah melalui kolaborasi dan pemetaan partisipatif.</p>
            </aside>
              <nav className="hero-menu" aria-label="Menu portal">
                <p className="hero-menu-title">Menu portal</p>
                <ul>
                  {portalMenu.map(({ href, icon: Icon, title }) => (
                    <li key={title}>
                      {href.startsWith("#")
                        ? <a href={href}><Icon size={17} /><span>{title}</span><ArrowUpRight size={14} /></a>
                        : <Link href={href}><Icon size={17} /><span>{title}</span><ArrowUpRight size={14} /></Link>}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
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
                Bidang tanah KW 4, KW 5, dan KW 6 adalah bidang yang secara administratif telah bersertipikat, tetapi belum memiliki representasi spasial yang valid dalam peta pertanahan digital. Fokus SIMPATI BITUNG adalah mempercepat penanganannya di Kantor Pertanahan Kota Bitung melalui lima komponen utama yang dijelaskan pada bagian berikut.
              </p>
              <p>
                Kegiatan ini berkaitan dengan tugas dan fungsi Kantor Pertanahan dalam Pasal 21 Peraturan Menteri ATR/Kepala BPN Nomor 17 Tahun 2020, khususnya survei dan pemetaan serta modernisasi pelayanan pertanahan berbasis elektronik, dan berada dalam lingkup tugas Seksi Survei dan Pemetaan.
              </p>
              <p>
                SIMPATI BITUNG diharapkan dapat menjadi inovasi dalam meningkatkan kualitas data pertanahan di Kota Bitung. Keberhasilan program ini tidak hanya ditentukan oleh pemanfaatan teknologi dan pengelolaan data, tetapi juga oleh keterlibatan aktif pemerintah kelurahan, masyarakat, serta seluruh pemangku kepentingan. Melalui kolaborasi tersebut, proses pemutakhiran dan pemetaan bidang tanah diharapkan menjadi lebih akurat, partisipatif, dan berkelanjutan.
              </p>
            </div>
          </div>
        </section>

        <section className="home-section section-warm" id="kondisi">
          <div className="container split">
            <div className="split-head">
              <h2>Mengapa KW 4, 5, dan 6 perlu dipercepat</h2>
              <p>Bidang yang belum terpetakan secara valid menghambat pelayanan pertanahan dan pencapaian Kota Lengkap.</p>
            </div>
            <div className="split-body">
              <dl className="portal-metrics metrics-three">
                {kwFacts.map(([value, label, note]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd><small>{note}</small></div>
                ))}
              </dl>
              <p>
                Data bidang tanah yang belum terpetakan perlu ditangani secara bertahap agar informasi pertanahan semakin lengkap, akurat, dan mudah digunakan dalam pelayanan.
              </p>
              <p>
                Pemutakhiran data membantu petugas dan masyarakat memastikan kesesuaian informasi bidang tanah, mendukung proses administrasi pertanahan, serta mengurangi potensi kesalahan lokasi dan batas bidang.
              </p>
            </div>
          </div>
        </section>

        <section className="home-section section-paper" id="inovasi">
          <div className="container split">
            <div className="split-head">
              <h2>Terobosan dan inovasi utama</h2>
              <p>Lima komponen utama yang menghubungkan penataan data, teknologi digital, dan keterlibatan masyarakat.</p>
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

        <section className="home-section section-warm" id="platform">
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

        <section className="home-section section-paper" id="alur">
          <div className="container split">
            <div className="split-head">
              <h2>Dari persiapan hingga evaluasi</h2>
              <p>Tahapan pelaksanaan disusun bertahap agar proses dapat dipantau dan ditindaklanjuti.</p>
            </div>
            <div className="split-body">
              <ol className="milestone-list">
                {milestones.map(([number, title, description]) => (
                  <li className="milestone-row" key={number}>
                    <span className="milestone-number" aria-hidden="true">{number}</span>
                    <div className="milestone-title"><h3>{title}</h3></div>
                    <p>{description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="home-section section-warm" id="target">
          <div className="container split">
            <div className="split-head">
              <h2>Target capaian</h2>
              <p>Capaian jangka pendek, menengah, dan panjang disusun selaras dengan tujuan aksi perubahan.</p>
            </div>
            <div className="split-body">
              <dl className="tool-list">
                {targets.map(([name, text]) => (
                  <div className="tool-row" key={name}>
                    <dt>{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="home-section section-paper" id="pihak">
          <div className="container split">
            <div className="split-head">
              <h2>Para pihak yang terlibat</h2>
              <p>Pemetaan partisipatif berjalan melalui kolaborasi antara Kantor Pertanahan, pemerintah kelurahan, dan masyarakat.</p>
            </div>
            <div className="split-body">
              <dl className="tool-list">
                {stakeholders.map(([name, text]) => (
                  <div className="tool-row" key={name}>
                    <dt>{name}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="home-section section-warm section-benefit" id="manfaat">
          <div className="container split">
            <div className="split-head">
              <h2>Manfaat yang dituju</h2>
              <p>Pemetaan partisipatif dan pembersihan data memutus rantai birokrasi pemutakhiran data yang tidak efisien.</p>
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

        <section className="home-section section-paper" id="statistik">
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

        <section className="home-section section-warm" id="profil">
          <div className="container split">
            <div className="split-head">
              <h2>Kantor Pertanahan Kota Bitung</h2>
            </div>
            <div className="split-body">
              <p className="lead-text">
                Unit pelaksana teknis Kementerian ATR/BPN di bawah Kantor Wilayah BPN Provinsi Sulawesi Utara, berlokasi di Jln. Stadion Duasudara, Kelurahan Manembo-nembo, Kecamatan Matuari, Kota Bitung.
              </p>
              <p>
                Berkomitmen pada integritas, profesionalisme, dan transparansi, Kantor Pertanahan Kota Bitung meraih predikat Wilayah Bebas dari Korupsi (WBK) dari Kementerian PANRB pada 27 November 2023.
              </p>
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
                <a className="contact-detail" href="tel:+6282353402431"><span className="contact-icon"><Phone size={20} /></span><span><b>Telepon</b><small>0823-5340-2431</small></span></a>
                <a className="contact-detail" href="mailto:seksispkantahkotabitung@gmail.com"><span className="contact-icon"><Mail size={20} /></span><span><b>Email</b><small>seksispkantahkotabitung@gmail.com</small></span></a>
                <div className="contact-detail"><span className="contact-icon"><MapPin size={20} /></span><span><b>Alamat</b><small>Jln. Stadion Duasudara, Kelurahan Manembo-nembo, Kecamatan Matuari, Kota Bitung</small></span></div>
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
