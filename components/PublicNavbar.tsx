"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X, Home, Info, Landmark, Lightbulb, Search, Phone } from "lucide-react";

const links = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/#informasi", label: "Informasi", Icon: Info },
  { href: "/#tentang", label: "Tentang", Icon: Landmark },
  { href: "/#inovasi", label: "Inovasi", Icon: Lightbulb },
  { href: "/pencarian", label: "Pencarian Bidang", Icon: Search },
  { href: "/#hubungi-kami", label: "Hubungi Kami", Icon: Phone },
];

/** Menu tambahan yang hanya tampil di panel mobile (di desktop sudah ada di Menu portal beranda). */
const mobileExtraLinks = [
  { href: "/#alur", label: "Tahapan" },
  { href: "/rekap-kw", label: "Rekapitulasi KW" },
  { href: "/#hubungi-kami", label: "Hubungi Kami" },
];

/** Titik pindah antara navigasi desktop dan panel mobile. Harus sama dengan breakpoint di globals.css. */
const DESKTOP_QUERY = "(min-width: 1080px)";

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    const media = window.matchMedia(DESKTOP_QUERY);
    function onMediaChange() {
      if (media.matches) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  const closeMobile = () => setOpen(false);

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link href="/" className="brand" aria-label="SIMPATI Bitung - Beranda" onClick={closeMobile}>
          <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" width={48} height={48} /></span>
          <span className="brand-copy"><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></span>
        </Link>

        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(({ href, label, Icon }) => <Link href={href} key={href}><Icon size={16} strokeWidth={1.9} aria-hidden="true" /><span>{label}</span></Link>)}
        </nav>

        <div className="header-actions">
          <Link className="btn small header-cta" href="/form">Formulir SIMPATI <ArrowRight size={15} /></Link>
          <button type="button" className="mobile-menu-toggle" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>

      {open && <div className="mobile-nav-panel" id="mobile-nav">
        <nav className="mobile-nav-scroll" aria-label="Navigasi utama">
          {[...links, ...mobileExtraLinks].map((link) => {
            const Icon = "Icon" in link ? link.Icon : undefined;
            return (
              <Link className="mobile-nav-link" href={link.href} key={link.href} onClick={closeMobile}>
                {Icon ? <Icon size={17} aria-hidden="true" /> : null}
                <span>{link.label}</span>
              </Link>
            );
          })}
          <Link className="mobile-nav-cta" href="/form" onClick={closeMobile}>Formulir SIMPATI <ArrowRight size={16} /></Link>
        </nav>
      </div>}
    </header>
  );
}
