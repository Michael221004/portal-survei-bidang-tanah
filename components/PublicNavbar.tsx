"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  Home,
  Info,
  Landmark,
  Lightbulb,
  Search,
  Phone,
  FileText,
  Map,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavLink = {
  href: string;
  label: string;
  Icon?: LucideIcon;
};

const links: NavLink[] = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/#informasi", label: "Informasi", Icon: Info },
  { href: "/#tentang", label: "Tentang", Icon: Landmark },
  { href: "/#inovasi", label: "Inovasi", Icon: Lightbulb },
  { href: "/pencarian", label: "Pencarian Bidang", Icon: Search },
  { href: "/#hubungi-kami", label: "Hubungi Kami", Icon: Phone },
];

/** Menu tambahan yang hanya tampil di panel mobile. */
const mobileExtraLinks: NavLink[] = [
  { href: "/#alur", label: "Tahapan" },
  { href: "/rekap-kw", label: "Rekapitulasi KW" },
  { href: "/#hubungi-kami", label: "Hubungi Kami" },
];

/** Harus sama dengan breakpoint navigasi desktop di globals.css. */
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
        <Link
          href="/"
          className="brand"
          aria-label="SIMPATI Bitung - Beranda"
          onClick={closeMobile}
        >
          <span className="brand-logo-wrap">
            <img
              src="/logo-simpati-bpn.png"
              alt="Logo ATR/BPN"
              className="brand-logo"
              width={48}
              height={48}
            />
          </span>
          <span className="brand-copy">
            <strong>SIMPATI BITUNG</strong>
            <small>
              Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung
            </small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map(({ href, label, Icon }) => (
            <Link href={href} key={href}>
              {Icon ? (
                <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
              ) : null}
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="btn small header-cta" href="/form">
            Formulir SIMPATI <ArrowRight size={15} />
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <nav className="mobile-tab-bar" aria-label="Navigasi bawah">
        <Link href="/" className="mobile-tab-link" onClick={closeMobile}>
          <Home size={19} strokeWidth={1.9} /><span>Beranda</span>
        </Link>
        <Link href="/#informasi" className="mobile-tab-link" onClick={closeMobile}>
          <Info size={19} strokeWidth={1.9} /><span>Informasi</span>
        </Link>
        <Link href="/pencarian" className="mobile-tab-link" onClick={closeMobile}>
          <Search size={19} strokeWidth={1.9} /><span>Cari Bidang</span>
        </Link>
        <Link href="/rekap-kw" className="mobile-tab-link" onClick={closeMobile}>
          <Map size={19} strokeWidth={1.9} /><span>Rekap KW</span>
        </Link>
        <Link href="/form" className="mobile-tab-link mobile-tab-primary" onClick={closeMobile}>
          <FileText size={19} strokeWidth={1.9} /><span>Formulir</span>
        </Link>
      </nav>

      {open && (
        <div className="mobile-nav-panel" id="mobile-nav">
          <nav className="mobile-nav-scroll" aria-label="Navigasi utama">
            {[...links, ...mobileExtraLinks].map(({ href, label, Icon }) => (
              <Link
                className="mobile-nav-link"
                href={href}
                key={href}
                onClick={closeMobile}
              >
                {Icon ? <Icon size={17} aria-hidden="true" /> : null}
                <span>{label}</span>
              </Link>
            ))}

            <Link
              className="mobile-nav-cta"
              href="/form"
              onClick={closeMobile}
            >
              Formulir SIMPATI <ArrowRight size={16} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
