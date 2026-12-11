import Link from "next/link";
import { ArrowLeft, ExternalLink, PlayCircle } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";

const DRIVE_FILE_ID = "15aWWnTBR1Xy1zs60ljcYjB53RWOZm4Cd";
const DRIVE_PREVIEW_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/preview`;
const DRIVE_OPEN_URL = `https://drive.google.com/file/d/${DRIVE_FILE_ID}/view`;

export const metadata = {
  title: "Video Cara Mengisi Formulir | SIMPATI BITUNG",
  description: "Video panduan pengisian formulir SIMPATI BITUNG.",
};

export default function CaraMengisiFormulirPage() {
  return (
    <>
      <PublicNavbar />
      <main className="testimoni-page">
        <div className="container testimoni-container">
          <Link href="/" className="testimoni-back"><ArrowLeft size={16} /> Kembali ke Beranda</Link>
          <header className="testimoni-heading">
            <span className="testimoni-kicker">SIMPATI BITUNG</span>
            <h1>Cara Mengisi Formulir</h1>
            <p>Video panduan pengisian formulir SIMPATI BITUNG.</p>
          </header>
          <section className="testimoni-media" aria-label="Video cara mengisi formulir">
            <div className="testimoni-media-head">
              <div className="testimoni-media-icon"><PlayCircle size={20} /></div>
              <div>
                <h2>Panduan Pengisian Formulir</h2>
                <p>Video panduan SIMPATI BITUNG.</p>
              </div>
            </div>
            <div className="testimoni-frame-wrap">
              <iframe
                src={`${DRIVE_PREVIEW_URL}?autoplay=1&mute=1`}
                title="Video cara mengisi formulir SIMPATI BITUNG"
                allow="autoplay; fullscreen"
                allowFullScreen
                loading="eager"
              />
            </div>
            <div className="testimoni-media-foot">
              <a href={DRIVE_OPEN_URL} target="_blank" rel="noreferrer">
                Buka video di Google Drive <ExternalLink size={15} />
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
