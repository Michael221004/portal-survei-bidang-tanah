import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIMPATI | Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung",
  description:
    "SIMPATI BITUNG adalah inovasi tata kelola percepatan peningkatan kualitas data pertanahan KW 4, KW 5, dan KW 6 melalui platform digital serta pemetaan partisipatif di Kota Bitung.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
