import Link from "next/link";
import { ArrowLeft, ExternalLink, Images } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";

const DRIVE_FILE_ID = "1auPkEvpVTmrCQJ91z6esv4brZy7eSRbO";
const DRIVE_PREVIEW_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/preview`;
const DRIVE_OPEN_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/view`;

export const metadata = {
  title: "Testimoni | SIMPATI BITUNG",
  description: "Testimoni kegiatan SIMPATI BITUNG.",
};

export default function TestimoniPage() {
  return (
    <>
      <PublicNavbar />
      <main className="testimoni-page">
        <div className="container testimoni-container">
          <Link href="/" className="testimoni-back"><ArrowLeft size={16} /> Kembali ke Beranda</Link>
          <header className="testimoni-heading">
            <span className="testimoni-kicker">SIMPATI BITUNG</span>
            <h1>Testimoni</h1>
            <p>Pengalaman dan tanggapan para pihak mengenai pelaksanaan SIMPATI BITUNG.</p>
          </header>

          <section className="testimoni-media" aria-label="Testimoni SIMPATI dari Google Drive">
            <div className="testimoni-media-head">
              <div className="testimoni-media-icon"><Images size={20} /></div>
              <div>
                <h2>Testimoni SIMPATI</h2>
                <p>Pengalaman dan tanggapan para pihak mengenai pelaksanaan SIMPATI BITUNG.</p>
              </div>
            </div>
            <div className="testimoni-frame-wrap">
              <iframe
                src={`${DRIVE_PREVIEW_URL}?autoplay=1&mute=1`}
                title="Testimoni SIMPATI BITUNG dari Google Drive"
                allow="autoplay"
                allowFullScreen
                loading="eager"
              />
            </div>
            <div className="testimoni-media-foot">
              
              <a href={DRIVE_OPEN_URL} target="_blank" rel="noreferrer">
                Buka testimoni di Google Drive <ExternalLink size={15} />
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
