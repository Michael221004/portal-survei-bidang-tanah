"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { slugifyKelurahan, wilayahBitung } from "@/lib/kelurahan";

const links = [
  { href: "/#tentang", label: "Tentang" },
  { href: "/#inovasi", label: "Inovasi" },
  { href: "/#platform", label: "Platform Digital" },
  { href: "/#alur", label: "Tahapan" },
  { href: "/#manfaat", label: "Manfaat" },
];

/** Titik pindah antara navigasi desktop dan panel mobile. Harus sama dengan breakpoint di globals.css. */
const DESKTOP_QUERY = "(min-width: 1080px)";

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [landOpen, setLandOpen] = useState(false);
  const [mobileLandOpen, setMobileLandOpen] = useState(false);
  const [openKecamatan, setOpenKecamatan] = useState<string | null>(null);
  const landRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setLandOpen(false);
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (landRef.current && !landRef.current.contains(event.target as Node)) setLandOpen(false);
    }
    const media = window.matchMedia(DESKTOP_QUERY);
    function onMediaChange() {
      if (media.matches) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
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
          {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
          <div className="land-nav-wrap" ref={landRef}>
            <button className="land-nav-trigger" type="button" aria-expanded={landOpen} aria-haspopup="true" onClick={() => setLandOpen((v) => !v)}>
              Bidang Belum Dipetakan <ChevronDown size={15} />
            </button>
            {landOpen && <div className="land-dropdown">
              <strong className="land-dropdown-heading">Pilih kelurahan di Kota Bitung</strong>
              {wilayahBitung.map((wilayah) => <section className="land-dropdown-group" key={wilayah.kecamatan}>
                <b>{wilayah.kecamatan}</b>
                <div className="land-dropdown-links">{wilayah.kelurahan.map((nama) => <Link key={nama} href={`/bidang-belum-dipetakan/${slugifyKelurahan(nama)}`} onClick={() => setLandOpen(false)}>{nama}</Link>)}</div>
              </section>)}
            </div>}
          </div>
        </nav>

        <div className="header-actions">
          <Link className="btn small header-cta" href="/form">Formulir <ArrowRight size={15} /></Link>
          <button type="button" className="mobile-menu-toggle" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>

      {open && <div className="mobile-nav-panel" id="mobile-nav">
        <nav className="mobile-nav-scroll" aria-label="Navigasi utama">
          {links.map((link) => <Link className="mobile-nav-link" href={link.href} key={link.href} onClick={closeMobile}>{link.label}</Link>)}

          <button type="button" className="mobile-nav-link mobile-nav-toggle" aria-expanded={mobileLandOpen} aria-controls="mobile-land-list" onClick={() => setMobileLandOpen((v) => !v)}>
            <span>Daftar Bidang Tanah Belum Dipetakan</span>
            <ChevronDown size={18} className={mobileLandOpen ? "chevron-open" : ""} />
          </button>

          {mobileLandOpen && <div className="mobile-land-list" id="mobile-land-list">
            {wilayahBitung.map((wilayah) => {
              const expanded = openKecamatan === wilayah.kecamatan;
              return <div className="mobile-land-group" key={wilayah.kecamatan}>
                <button type="button" className="mobile-land-summary" aria-expanded={expanded} onClick={() => setOpenKecamatan(expanded ? null : wilayah.kecamatan)}>
                  <span>Kecamatan {wilayah.kecamatan}</span>
                  <small>{wilayah.kelurahan.length} kelurahan</small>
                  <ChevronDown size={16} className={expanded ? "chevron-open" : ""} />
                </button>
                {expanded && <div className="mobile-land-links">
                  {wilayah.kelurahan.map((nama) => <Link key={nama} href={`/bidang-belum-dipetakan/${slugifyKelurahan(nama)}`} onClick={closeMobile}>{nama}</Link>)}
                </div>}
              </div>;
            })}
          </div>}

          <Link className="mobile-nav-cta" href="/form" onClick={closeMobile}>Isi Formulir <ArrowRight size={16} /></Link>
        </nav>
      </div>}
    </header>
  );
}
