import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./forms-admin.css";

export const metadata: Metadata = {
  title: "SIMPATI | Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung",
  description:
    "SIMPATI BITUNG adalah upaya percepatan pemetaan bidang tanah terdaftar yang belum terpetakan melalui kolaborasi Kantor Pertanahan Kota Bitung, pemerintah kelurahan, dan masyarakat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#16314C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
