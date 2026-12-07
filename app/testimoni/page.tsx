import Link from "next/link";
import { ArrowLeft, ExternalLink, Images } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";

const DRIVE_FILE_ID = "1auPkEvpVTmrCQJ91z6esv4brZy7eSRbO";
const DRIVE_PREVIEW_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/preview`;
const DRIVE_OPEN_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/view`;

export const metadata = {
  title: "Testimoni dan Dokumentasi | SIMPATI BITUNG",
  description: "Dokumentasi dan testimoni kegiatan SIMPATI BITUNG.",
};

export default function TestimoniPage() {
  return (
    <>
      <PublicNavbar />
      <main className="testimoni-page" id="isi-utama">
        <div className="container testimoni-container">
          <Link href="/" className="testimoni-back"><ArrowLeft size={16} /> Kembali ke Beranda</Link>
          <header className="testimoni-heading">
            <span className="testimoni-kicker">SIMPATI BITUNG</span>
            <h1>Testimoni dan Dokumentasi</h1>
            <p>Dokumentasi kegiatan dan pengalaman para pihak dalam mendukung pemutakhiran data serta pemetaan partisipatif bidang tanah di Kota Bitung.</p>
          </header>

          <section className="testimoni-media" aria-label="Dokumentasi dari Google Drive">
            <div className="testimoni-media-head">
              <div className="testimoni-media-icon"><Images size={20} /></div>
              <div>
                <h2>Dokumentasi SIMPATI</h2>
                <p>Konten ditampilkan dari Google Drive.</p>
              </div>
            </div>
            <div className="testimoni-frame-wrap">
              <iframe
                src={DRIVE_PREVIEW_URL}
                title="Dokumentasi dan testimoni SIMPATI BITUNG dari Google Drive"
                allow="autoplay"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <div className="testimoni-media-foot">
              <p>Jika dokumentasi tidak tampil, pastikan akses file Google Drive diatur menjadi “Siapa saja yang memiliki link – Pelihat”.</p>
              <a href={DRIVE_OPEN_URL} target="_blank" rel="noreferrer">
                Buka file di Google Drive <ExternalLink size={15} />
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
