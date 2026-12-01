"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { slugifyKelurahan, wilayahBitung } from "@/lib/kelurahan";

const links = [
  { href: "/#tentang", label: "Tentang" },
  { href: "/#inovasi", label: "Inovasi" },
  { href: "/#platform", label: "Platform Digital" },
  { href: "/#alur", label: "Tahapan" },
  { href: "/#manfaat", label: "Manfaat" },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [landOpen, setLandOpen] = useState(false);
  return (
    <header className="public-header">
      <div className="container public-header-inner">
        <Link href="/" className="brand" aria-label="SIMPATI - Beranda" onClick={() => setOpen(false)}>
          <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" /></span>
          <span className="brand-copy"><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}
          <div className="land-nav-wrap">
            <button className="land-nav-trigger" type="button" aria-expanded={landOpen} onClick={() => setLandOpen((v) => !v)}>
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
          <button type="button" className="mobile-menu-toggle" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      {open && <div className="mobile-nav-panel">
        {links.map((link) => <Link href={link.href} key={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}
        <details className="mobile-land-details"><summary>Daftar Bidang Tanah Belum Dipetakan</summary>
          {wilayahBitung.map((wilayah) => <details className="mobile-land-group" key={wilayah.kecamatan}><summary>{wilayah.kecamatan}</summary>
            {wilayah.kelurahan.map((nama) => <Link key={nama} href={`/bidang-belum-dipetakan/${slugifyKelurahan(nama)}`} onClick={() => setOpen(false)}>{nama}</Link>)}
          </details>)}
        </details>
        <Link className="mobile-nav-cta" href="/form" onClick={() => setOpen(false)}>Isi Formulir <ArrowRight size={16} /></Link>
      </div>}
    </header>
  );
}
