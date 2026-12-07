"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Home, Info, Landmark, Lightbulb, Search, Phone, FilePenLine, Menu, X } from "lucide-react";

const links = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/#informasi", label: "Informasi", Icon: Info },
  { href: "/#tentang", label: "Tentang", Icon: Landmark },
  { href: "/#inovasi", label: "Inovasi", Icon: Lightbulb },
  { href: "/pencarian", label: "Pencarian Bidang", Icon: Search },
  { href: "/#hubungi-kami", label: "Hubungi Kami", Icon: Phone },
];

/** Menu tambahan yang hanya tampil di panel mobile. */
const mobileExtraLinks = [
  { href: "/#alur", label: "Tahapan" },
  { href: "/rekap-kw", label: "Rekapitulasi KW" },
  { href: "/testimoni", label: "Testimoni dan Dokumentasi" },
];

/** Titik pindah antara navigasi desktop dan panel mobile. Harus sama dengan breakpoint di globals.css. */
const DESKTOP_QUERY = "(min-width: 1080px)";

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen((current) => {
          if (current) toggleRef.current?.focus();
          return false;
        });
      }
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
  const current = (href: string) => (!href.includes("#") && href === pathname ? "page" : undefined);

  return (
    <>
      <a href="#isi-utama" className="skip-link">Langsung ke isi halaman</a>
      <div className="gov-strip on-dark">
        <div className="container gov-strip-inner">
          <span>Kementerian Agraria dan Tata Ruang / Badan Pertanahan Nasional</span>
          <span>Kantor Pertanahan Kota Bitung</span>
        </div>
      </div>
      <header className="public-header">
        <div className="public-header-inner">
          <Link href="/" className="brand" aria-label="SIMPATI Bitung, ke beranda" onClick={closeMobile}>
            <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="" className="brand-logo" width={52} height={52} /></span>
            <span className="brand-copy"><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></span>
          </Link>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {links.map(({ href, label, Icon }) => <Link href={href} key={href} aria-current={current(href)}><Icon size={16} strokeWidth={1.9} aria-hidden="true" />{label}</Link>)}
          </nav>

          <div className="header-actions">
            <Link className="btn small header-cta" href="/form"><FilePenLine size={16} /> Isi Formulir SIMPATI</Link>
            <button ref={toggleRef} type="button" className="mobile-menu-toggle" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>
              {open ? <><X size={18} /> Tutup</> : <><Menu size={18} /> Menu</>}
            </button>
          </div>
        </div>

        {open && (
          <div className="mobile-nav-panel" id="mobile-nav">
            <nav className="mobile-nav-scroll" aria-label="Navigasi utama">
              {[...links, ...mobileExtraLinks].map((link) => (
                <Link className="mobile-nav-link" href={link.href} key={link.href} aria-current={current(link.href)} onClick={closeMobile}>{link.label}</Link>
              ))}
              <Link className="mobile-nav-cta" href="/form" onClick={closeMobile}>Isi Formulir SIMPATI</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
