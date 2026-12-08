"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ClipboardList,
  Ellipsis,
  FileText,
  Home,
  Info,
  Landmark,
  Lightbulb,
  ListOrdered,
  Phone,
  Search,
  type LucideIcon,
} from "lucide-react";

type NavLink = { href: string; label: string; Icon: LucideIcon };
type TabLink = NavLink & { primary?: boolean };

/** Menu pil melayang (laptop / layar lebar). */
const desktopLinks: NavLink[] = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/#informasi", label: "Informasi", Icon: Info },
  { href: "/#tentang", label: "Tentang", Icon: Landmark },
  { href: "/#inovasi", label: "Inovasi", Icon: Lightbulb },
  { href: "/pencarian", label: "Pencarian Bidang", Icon: Search },
  { href: "/#hubungi-kami", label: "Hubungi Kami", Icon: Phone },
];

/** Tab utama di bottom bar (HP). Formulir di tengah sebagai aksi utama. */
const tabLinks: TabLink[] = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/pencarian", label: "Pencarian", Icon: Search },
  { href: "/form", label: "Formulir", Icon: FileText, primary: true },
  { href: "/pencarian?tab=kw", label: "Rekap KW", Icon: ClipboardList },
];

/** Sisa menu yang dibuka lewat tab "Lainnya". */
const moreLinks: NavLink[] = [
  { href: "/#informasi", label: "Informasi", Icon: Info },
  { href: "/#tentang", label: "Tentang", Icon: Landmark },
  { href: "/#inovasi", label: "Inovasi", Icon: Lightbulb },
  { href: "/#alur", label: "Tahapan", Icon: ListOrdered },
  { href: "/#hubungi-kami", label: "Hubungi Kami", Icon: Phone },
];

/** Titik pindah antara pil desktop dan bottom tab bar. Harus sama dengan breakpoint di globals.css. */
const DESKTOP_QUERY = "(min-width: 1080px)";

export default function PublicNavbar() {
  const pathname = usePathname() ?? "";
  const [moreOpen, setMoreOpen] = useState(false);
  const [kwTab, setKwTab] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  /** Pil laptop menciut jadi logo saat halaman di-scroll; terbuka lagi saat kursor diarahkan (diatur di CSS). */
  useEffect(() => {
    function onScroll() {
      setCollapsed(window.scrollY > 80);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** Tab "Rekap KW" membuka /pencarian?tab=kw; bedakan dari tab "Pencarian" yang path-nya sama. */
  useEffect(() => {
    setKwTab(new URLSearchParams(window.location.search).get("tab") === "kw");
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMoreOpen(false);
    }
    const media = window.matchMedia(DESKTOP_QUERY);
    function onMediaChange() {
      if (media.matches) setMoreOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    media.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const closeMore = () => setMoreOpen(false);
  const isTabActive = (href: string) => {
    if (href === "/pencarian") return pathname === "/pencarian" && !kwTab;
    if (href.startsWith("/pencarian?tab=kw")) return pathname === "/pencarian" && kwTab;
    return pathname === href;
  };

  return (
    <>
      <header className={`public-header${collapsed ? " is-collapsed" : ""}`}>
        <div className="public-header-inner">
          <Link href="/" className="brand" aria-label="SIMPATI Bitung - Beranda" onClick={closeMore}>
            <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" width={48} height={48} /></span>
            <span className="brand-copy"><strong>SIMPATI BITUNG</strong><small>Sinergi Masyarakat untuk Pemetaan Partisipatif Kota Bitung</small></span>
          </Link>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {desktopLinks.map(({ href, label, Icon }) => (
              <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}>
                <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link className="btn small header-cta" href="/form">Formulir SIMPATI <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
      </header>

      {/* Bottom tab bar & sheet sengaja di luar <header>: backdrop-filter pada header akan merusak position: fixed. */}
      {moreOpen && <button type="button" className="more-backdrop" aria-label="Tutup menu lainnya" onClick={closeMore} />}
      {moreOpen && (
        <div className="more-sheet" id="more-sheet" role="dialog" aria-label="Menu lainnya">
          {moreLinks.map(({ href, label, Icon }) => (
            <Link className="more-link" href={href} key={href} onClick={closeMore}>
              <span className="more-link-icon"><Icon size={18} aria-hidden="true" /></span>
              <span>{label}</span>
            </Link>
          ))}
        </div>
      )}

      <nav className={`tabbar${moreOpen ? " more-open" : ""}`} aria-label="Navigasi bawah">
        {tabLinks.map(({ href, label, Icon, primary }) => (
          <Link
            href={href}
            key={href}
            className={`tab-item${primary ? " tab-primary" : ""}`}
            aria-current={isTabActive(href) ? "page" : undefined}
            onClick={() => {
              setKwTab(href.includes("tab=kw"));
              closeMore();
            }}
          >
            <span className="tab-icon"><Icon size={primary ? 22 : 21} strokeWidth={primary ? 2.1 : 1.9} aria-hidden="true" /></span>
            <span>{label}</span>
          </Link>
        ))}
        <button
          type="button"
          className={`tab-item${moreOpen ? " is-open" : ""}`}
          aria-expanded={moreOpen}
          aria-controls="more-sheet"
          onClick={() => setMoreOpen((v) => !v)}
        >
          <span className="tab-icon"><Ellipsis size={21} strokeWidth={1.9} aria-hidden="true" /></span>
          <span>Lainnya</span>
        </button>
      </nav>
    </>
  );
}
