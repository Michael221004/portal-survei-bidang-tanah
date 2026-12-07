import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";
import VisitorTracker from "@/components/VisitorTracker";
import ScrollTrack from "@/components/ScrollTrack";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import { IconArrow, IconCamera, IconChart, IconChat, IconChecklist, IconClock, IconForm, IconMail, IconParcel, IconParcelSearch, IconPeople, IconPhone, IconPin, IconQr, IconScreen, IconSync, IconTable } from "@/components/Icons";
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
  ["01", "Persiapan dan klasterisasi data", "Minggu 1–2", "Koordinasi dengan mentor (Kepala Kantor), pembentukan Tim Efektif (SK Kepala Kantor), serta ekstraksi dan klasterisasi basis data KW 456 dari KKP per kelurahan."],
  ["02", "Pembangunan platform digital", "Minggu 3–4", "Perancangan E-Form, Barcode/QR, Google Spreadsheets, dan WhatsApp, serta uji coba alur berbagi data dan notifikasi."],
  ["03", "Pelatihan internal dan sosialisasi", "Minggu 5", "Pelatihan internal pegawai dan sosialisasi ke kelurahan, perangkat lingkungan, tokoh, serta masyarakat."],
  ["04", "Pemetaan partisipatif dan optimalisasi data", "Minggu 6–7", "Pengumpulan data lapangan via E-Form/QR, optimalisasi data tekstual dan spasial dengan pendampingan masyarakat/kelurahan, serta validasi dan integrasi ke basis data."],
  ["05", "Tindak lanjut Daftar K4.2", "Minggu 8", "Identifikasi data belum valid, pembahasan dan kesepakatan dengan pemerintah setempat, serta penonaktifan sementara pada KKP sesuai ketentuan."],
  ["06", "Monitoring, evaluasi, dan pelaporan", "Pasca-implementasi", "Monitoring capaian melalui dashboard, evaluasi dan survei kepuasan, serta penyusunan laporan."],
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

/** Angka dari Bab II dokumen RAP (Monitoring Kualitas Data Spasial ATR/BPN). Sesuaikan bila ada pemutakhiran. */
const kwFacts = [
  ["22.086", "Bidang berkategori KW 456", "Menurut Monitoring Kualitas Data Spasial Bidang Tanah ATR/BPN"],
  ["61.778", "Total bidang tanah terdaftar", "Di wilayah Kantor Pertanahan Kota Bitung"],
  ["100%", "Wilayah terpetakan foto udara", "Dapat dijadikan referensi verifikasi dan koreksi data spasial"],
] as const;

const services = [
  { href: "/form", title: "Formulir SIMPATI", text: "Sampaikan informasi letak dan data bidang tanah tanpa harus datang ke kantor.", main: true },
  { href: "/pencarian", title: "Pencarian bidang", text: "Cari bidang tanah belum terpetakan berdasarkan nama pemilik atau kelurahan, lalu unduh tabelnya." },
  { href: "/pencarian?tab=kw", title: "Rekapitulasi KW", text: "Jumlah data KW 4, 5, dan 6 per kecamatan dan kelurahan." },
  { href: "/testimoni", title: "Dokumentasi", text: "Dokumentasi kegiatan dan testimoni para pihak." },
] as const;

/** Ikon tiap layanan: formulir, bidang + pencarian, tabel KW, kamera dokumentasi. */
const serviceIcons: Record<(typeof services)[number]["href"], React.ReactNode> = {
  "/form": <IconForm size={26} />,
  "/pencarian": <IconParcelSearch size={26} />,
  "/pencarian?tab=kw": <IconTable size={26} />,
  "/testimoni": <IconCamera size={26} />,
};

/** Diagram bidang tanah: garis batas dan titik patok. Menggambarkan objek yang dipetakan program, bukan ilustrasi dekoratif. */
function ParcelDiagram() {
  const edge = "rgba(213,224,234,.38)";
  const vertices: [number, number][] = [[170, 120], [330, 96], [392, 190], [352, 300], [196, 320], [128, 214]];
  return (
    <svg viewBox="0 0 520 420" role="img" aria-labelledby="parcel-title" focusable="false">
      <title id="parcel-title">Diagram sebuah bidang tanah dengan enam titik batas, dikelilingi bidang-bidang tetangga</title>
      <g className="pd-nb" fill="none" stroke={edge} strokeWidth="1.5" strokeLinejoin="round">
        <polygon points="20,150 170,120 128,214 20,260" />
        <polygon points="170,120 330,96 310,28 140,40" />
        <polygon points="330,96 392,190 486,168 450,60 310,28" />
        <polygon points="392,190 352,300 440,350 500,260 486,168" />
        <polygon points="352,300 196,320 220,390 420,396 440,350" />
        <polygon points="196,320 128,214 20,260 40,370 220,390" />
      </g>
      <polygon points="170,120 330,96 392,190 352,300 196,320 128,214" className="pd-main" pathLength={1} fill="#f5c12f" fillOpacity={0.07} stroke="#f5c12f" strokeWidth="3.5" strokeLinejoin="round" />
      {vertices.map(([x, y], i) => <rect className="pd-v" style={{ "--i": i } as React.CSSProperties} key={`${x}-${y}`} x={x - 7} y={y - 7} width="14" height="14" fill="#f5c12f" stroke="#16314c" strokeWidth="2" />)}
      <g className="pd-label">
        <text x="262" y="214" textAnchor="middle" fill="#ffffff" fontFamily="var(--serif)" fontSize="24" fontWeight="700">Bidang tanah</text>
        <text x="404" y="226" fill="#d5e0ea" fontSize="19">Titik batas</text>
        <path d="M402 220 L394 196" stroke="#d5e0ea" strokeWidth="1.5" fill="none" />
      </g>
    </svg>
  );
}

export default async function Home() {
  const stats = await getStats();

  return (
    <>
      <VisitorTracker />
      <PublicNavbar />
      <main className="simpati-home" id="isi-utama">
        <section className="home-hero on-dark" id="beranda" aria-labelledby="judul-utama">
          <div className="container home-hero-grid">
            <div>
              <h1 id="judul-utama" className="rise rise-1">Data pertanahan yang lebih terhubung. Pemetaan yang lebih partisipatif.</h1>
              <p className="hero-lead rise rise-2">
                <strong>SIMPATI BITUNG</strong> (Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung) adalah upaya percepatan pemetaan bidang tanah terdaftar yang belum terpetakan, melalui kolaborasi Kantor Pertanahan, pemerintah kelurahan, dan masyarakat dengan dukungan platform digital.
              </p>
              <div className="hero-actions rise rise-3">
                <Link href="/form" className="btn btn-gold">Isi Formulir SIMPATI</Link>
                <Link href="/pencarian" className="btn btn-line">Cari bidang tanah belum terpetakan</Link>
              </div>
            </div>
            <figure className="hero-fig">
              <ParcelDiagram />
              <figcaption>Pemetaan partisipatif menempatkan batas bidang tanah seperti ini pada peta digital.</figcaption>
            </figure>
          </div>
        </section>

        <section className="sec sec-white" id="layanan" aria-labelledby="judul-layanan">
          <div className="container">
            <h2 className="sr-only" id="judul-layanan">Layanan portal</h2>
            <ul className="service-list">
              {services.map((item) => (
                <li className={"main" in item ? "service-main" : undefined} key={item.href}>
                  <Link href={item.href}>
                    <span className="tile" aria-hidden="true">{serviceIcons[item.href]}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className="go" aria-hidden="true"><IconArrow size={20} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sec" id="informasi">
          <div className="container">
            <div className="sec-head">
              <h2>Panduan dan informasi</h2>
              <p>Cara memakai layanan SIMPATI dan penjelasan singkat tentang program.</p>
            </div>
            <Reveal>
              <ScrollTrack label="Panduan dan informasi">
                {informasiItems.map((item) => (
                  <li className="tcard info-card" key={item.id}>
                    <Link href={item.href ?? "/"} draggable={false}>
                      {item.image && <img className={item.fit === "contain" ? "is-contain" : undefined} src={item.image} alt="" width={320} height={213} loading="lazy" decoding="async" draggable={false} />}
                      <div className="tcard-body">
                        <span className="info-cat">{item.category}{item.date ? `, ${item.date}` : ""}</span>
                        <h3>{item.title}</h3>
                        <p>{item.summary}</p>
                        <span className="card-go">Buka<IconArrow size={18} /></span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ScrollTrack>
            </Reveal>
          </div>
        </section>

        <section className="sec sec-tint" id="kondisi">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Mengapa KW 4, 5, dan 6 perlu dipercepat</h2>
              <p>Bidang yang belum terpetakan secara valid menghambat pelayanan pertanahan dan pencapaian Kota Lengkap.</p>
            </div>
            <div>
              <dl className="fact-list">
                {kwFacts.map(([value, label, note]) => (
                  <div key={label}><dd><CountUp value={Number(value.replace(/\D/g, ""))} suffix={value.endsWith("%") ? "%" : ""} /></dd><dt>{label}</dt><small>{note}</small></div>
                ))}
              </dl>
              <p className="source-note">Sumber: Bab II dokumen RAP SIMPATI BITUNG.</p>
              <div className="prose" style={{ marginTop: 28 }}>
                <p>Kondisi ini umumnya disebabkan oleh pendaftaran tanah masa lalu yang berbasis dokumen manual, keterbatasan data koordinat pada sertipikat lama, belum optimalnya integrasi data analog ke sistem digital, perubahan kondisi fisik lapangan, serta keterbatasan sumber daya untuk validasi dan pemutakhiran data spasial.</p>
                <p>Dampaknya terasa pada pemeliharaan data, peralihan hak, pemecahan atau penggabungan bidang, dan layanan informasi pertanahan, serta berpotensi menimbulkan tumpang tindih data, konflik batas, dan ketidakpastian lokasi bidang tanah.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec-white" id="tentang">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Latar belakang dan arah perubahan</h2>
            </div>
            <div className="prose">
              <p className="lead-text">SIMPATI BITUNG mendorong pergeseran dari proses yang internal-sentris menuju pemutakhiran data pertanahan yang kolaboratif, berbasis data, dan melibatkan masyarakat serta perangkat kelurahan.</p>
              <p>Bidang tanah KW 4, KW 5, dan KW 6 adalah bidang yang secara administratif telah bersertipikat, tetapi belum memiliki representasi spasial yang valid dalam peta pertanahan digital. Fokus SIMPATI BITUNG adalah mempercepat penanganannya di Kantor Pertanahan Kota Bitung melalui lima komponen utama yang dijelaskan pada bagian berikut.</p>
              <p>Kegiatan ini berkaitan dengan tugas dan fungsi Kantor Pertanahan dalam Pasal 21 Peraturan Menteri ATR/Kepala BPN Nomor 17 Tahun 2020, khususnya survei dan pemetaan serta modernisasi pelayanan pertanahan berbasis elektronik, dan berada dalam lingkup tugas Seksi Survei dan Pemetaan.</p>
              <p>SIMPATI BITUNG merupakan adopsi dan adaptasi praktik baik dari studi lapangan di Kantor Pertanahan Kabupaten Jember, yang menunjukkan bahwa peningkatan kualitas data ditentukan juga oleh keterlibatan pemerintah kelurahan, masyarakat, dan pemangku kepentingan lainnya.</p>
            </div>
          </div>
        </section>

        <section className="sec" id="inovasi">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Terobosan dan inovasi utama</h2>
              <p>Lima komponen utama yang menghubungkan penataan data, teknologi digital, dan keterlibatan masyarakat.</p>
            </div>
            <ol className="num-list">
              {innovations.map((item) => (
                <li className="num-item" id={`inovasi-${item.number}`} key={item.number}>
                  <span className="n" aria-hidden="true">{item.number}</span>
                  <div>
                    <p className="tag">{item.label}</p>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <p className="outcome">{item.result}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec sec-white" id="platform">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Teknologi sebagai penghubung, bukan penghalang</h2>
              <p>Platform berbagi data mempermudah akses dan koordinasi para pemangku kepentingan tanpa harus selalu datang ke Kantor Pertanahan, dengan tetap berpedoman pada ketentuan akses informasi publik.</p>
              <Link href="/form" className="text-link">Buka Formulir SIMPATI</Link>
            </div>
            <dl className="term-list">
              {tools.map(([name, text], i) => (
                <div className="term-row" key={name}><dt><span className="tile sm" aria-hidden="true">{[<IconForm key="f" />, <IconQr key="q" />, <IconTable key="t" />, <IconChat key="c" />][i]}</span>{name}</dt><dd>{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section className="sec sec-tint" id="alur">
          <div className="container">
            <div className="sec-head">
              <h2>Dari persiapan hingga evaluasi</h2>
              <p>Enam tahap pelaksanaan disusun berurutan agar proses dapat dipantau dan ditindaklanjuti.</p>
            </div>
            <Reveal>
              <ScrollTrack label="Tahapan pelaksanaan" hint="Geser untuk mengikuti tahapan dari awal sampai akhir">
                {milestones.map(([number, title, time, description], i) => (
                  <li className="tcard step-card" key={number}>
                    <div className="step-top">
                      <span className="tile" aria-hidden="true">{[<IconChecklist key="a" />, <IconScreen key="b" />, <IconPeople key="c" />, <IconParcel key="d" />, <IconSync key="e" />, <IconChart key="f" />][i]}</span>
                      <span className="n" aria-hidden="true">{number}</span>
                    </div>
                    <h3>{title}</h3>
                    <span className="when">{time}</span>
                    <p>{description}</p>
                  </li>
                ))}
              </ScrollTrack>
            </Reveal>
          </div>
        </section>

        <section className="sec sec-white" id="target">
          <div className="container cols-2">
            <div>
              <div className="sec-head">
                <h2>Target capaian</h2>
                <p>Capaian jangka pendek, menengah, dan panjang, selaras dengan tujuan aksi perubahan.</p>
              </div>
              <dl className="term-list stacked">
                {targets.map(([name, text]) => (
                  <div className="term-row" key={name}><dt>{name}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </div>
            <div id="pihak">
              <div className="sec-head">
                <h2>Para pihak yang terlibat</h2>
                <p>Kolaborasi antara Kantor Pertanahan, pemerintah kelurahan, dan masyarakat.</p>
              </div>
              <dl className="term-list stacked">
                {stakeholders.map(([name, text]) => (
                  <div className="term-row" key={name}><dt>{name}</dt><dd>{text}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="sec" id="manfaat">
          <div className="container">
            <div className="sec-head">
              <h2>Manfaat yang dituju</h2>
              <p>Pemetaan partisipatif dan pembersihan data memutus rantai birokrasi pemutakhiran data yang tidak efisien.</p>
            </div>
            <ol className="benefit-grid">
              {benefits.map(([number, title, text]) => (
                <li className="benefit-item" key={number}>
                  <span className="n" aria-hidden="true">{number}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec sec-white" id="profil">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Kantor Pertanahan Kota Bitung</h2>
            </div>
            <div>
              <div className="prose">
                <p className="lead-text">Unit pelaksana teknis Kementerian ATR/BPN di bawah Kantor Wilayah BPN Provinsi Sulawesi Utara, berlokasi di Jln. Stadion Duasudara, Kelurahan Manembo-nembo, Kecamatan Matuari, Kota Bitung.</p>
                <p>Berkomitmen pada integritas, profesionalisme, dan transparansi, Kantor Pertanahan Kota Bitung meraih predikat Wilayah Bebas dari Korupsi (WBK) dari Kementerian PANRB pada 27 November 2023.</p>
              </div>
              <h3 style={{ marginTop: 40, color: "var(--navy)", fontSize: 19 }}>Aktivitas portal</h3>
              <dl className="metric-pair" style={{ marginTop: 12 }}>
                <div><dt>Kunjungan portal</dt><dd><CountUp value={stats.visitors} /></dd><small>Total kunjungan yang tercatat</small></div>
                <div><dt>Formulir masuk</dt><dd><CountUp value={stats.submissions} /></dd><small>Pengiriman formulir melalui portal</small></div>
              </dl>
              <p className="fine-print">Angka ini mencatat aktivitas portal, bukan jumlah bidang tanah yang telah tervalidasi atau terpetakan.</p>
            </div>
          </div>
        </section>

        <section className="sec sec-tint" id="hubungi-kami">
          <div className="container split">
            <div className="sec-head split-head">
              <h2>Hubungi Kami</h2>
              <p>Untuk informasi dan kebutuhan pelayanan pertanahan, hubungi Kantor Pertanahan Kota Bitung melalui kanal berikut.</p>
            </div>
            <dl className="contact-list">
              <div className="contact-row"><dt><IconClock size={20} />Jam pelayanan</dt><dd>Senin sampai Jumat, 08.00 sampai 16.00 WITA<small>Sabtu (PELATARAN), 09.00 sampai 14.00 WITA</small></dd></div>
              <div className="contact-row"><dt><IconPhone size={20} />Telepon</dt><dd><a href="tel:+6282353402431">0823-5340-2431</a></dd></div>
              <div className="contact-row"><dt><IconMail size={20} />Email</dt><dd><a href="mailto:seksispkantahkotabitung@gmail.com">seksispkantahkotabitung@gmail.com</a></dd></div>
              <div className="contact-row"><dt><IconPin size={20} />Alamat</dt><dd>Jln. Stadion Duasudara, Kelurahan Manembo-nembo, Kecamatan Matuari, Kota Bitung</dd></div>
              <div className="contact-row">
                <dt>Media sosial</dt>
                <dd>
                  <ul className="social-links">
                    <li><a href="https://www.instagram.com/kantahkotbitung/" target="_blank" rel="noreferrer">Instagram @kantahkotbitung</a></li>
                    <li><a href="https://www.tiktok.com/@kantahkotbitung" target="_blank" rel="noreferrer">TikTok @kantahkotbitung</a></li>
                    <li><a href="https://x.com/kantahkotbitung" target="_blank" rel="noreferrer">X @kantahkotbitung</a></li>
                    <li><a href="https://www.facebook.com/atrbpnbitung" target="_blank" rel="noreferrer">Facebook atrbpnbitung</a></li>
                    <li><a href="https://www.youtube.com/results?search_query=Kantah+Bitung" target="_blank" rel="noreferrer">YouTube Kantah Bitung</a></li>
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      <footer className="institution-footer on-dark">
        <div className="container footer-main">
          <div className="footer-identity">
            <span className="footer-logo-wrap"><img src="/logo-simpati-bpn.png" alt="" className="brand-logo" width={48} height={48} /></span>
            <div>
              <strong>SIMPATI BITUNG</strong>
              <p>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung. Program Kantor Pertanahan Kota Bitung.</p>
            </div>
          </div>
          <ul className="footer-links">
            <li><Link href="/form">Formulir SIMPATI</Link></li>
            <li><Link href="/pencarian">Pencarian bidang</Link></li>
            <li><Link href="/rekap-kw">Rekapitulasi KW</Link></li>
            <li><Link href="/#hubungi-kami">Hubungi Kami</Link></li>
            <li><Link href="/admin">Akses administrator</Link></li>
          </ul>
        </div>
        <div className="container footer-legal"><span>Portal informasi dan pendataan survei bidang tanah.</span><span>© {new Date().getFullYear()} SIMPATI BITUNG</span></div>
      </footer>
    </>
  );
}
