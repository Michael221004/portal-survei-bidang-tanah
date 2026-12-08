"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, LoaderCircle, Search, X } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";
import { supabase, isConfigured } from "@/lib/supabase";
import { wilayahBitung } from "@/lib/kelurahan";

type Parcel = {
  id: string;
  surat_ukur?: string | null;
  kecamatan: string;
  kelurahan: string;
  land_area: number | string | null;
  measurement_year: number | null;
  kw: number | null;
  first_owner?: string | null;
  last_owner?: string | null;
};

const COLUMNS = "id,kecamatan,kelurahan,land_area,measurement_year,kw,first_owner,last_owner";
const ONLY_GOOGLE_SHEETS_DATA = true;
const PAGE_SIZE = 30;
const EXPORT_CHUNK = 1000;
const MIN_CHARS = 2;
const DEBOUNCE_MS = 200;

/** Buang karakter yang punya arti khusus di filter PostgREST (.or) dan wildcard ilike. */
const cleanTerm = (value: string) => value.replace(/[,()%*_\\]/g, " ").replace(/\s+/g, " ").trim();

function fetchRange(term: string, kelurahan: string, from: number, to: number, withCount: boolean, publicSearch = false) {
  let query = supabase
    .from("unmapped_land_parcels")
    .select(COLUMNS, withCount ? { count: "exact" } : undefined)
    .eq("is_mapped", false);
  // Sementara hanya tampilkan data hasil sinkronisasi Google Sheets (punya nomor_hak).
  // Data impor Excel lama tetap ada di database tetapi disembunyikan dari publik.
  // Ubah ke false untuk menampilkan semua data lagi.
  if (ONLY_GOOGLE_SHEETS_DATA) query = query.not("nomor_hak", "is", null);
  if (kelurahan) query = query.eq("kelurahan", kelurahan);
  // Pencarian publik hanya menampilkan KW 4, 5, dan 6.
  // Ekspor per kelurahan tetap memuat seluruh KW sesuai fungsi unduh yang sudah ada.
  if (publicSearch) query = query.in("kw", [4, 5, 6]);
  if (term) {
    // Setiap kata harus cocok di nama pemilik pertama atau terakhir.
    for (const word of term.split(" ")) {
      query = query.or(`first_owner.ilike.*${word}*,last_owner.ilike.*${word}*,owner_name.ilike.*${word}*`);
    }
  }
  return query.order("kelurahan").order("first_owner", { nullsFirst: false }).order("id").range(from, to);
}

const formatArea = (v: Parcel["land_area"]) => (v == null || v === "" ? "—" : `${Number(v).toLocaleString("id-ID")} m²`);

type KWSummaryRow = {
  kecamatan: string;
  kelurahan: string;
  kw4: number;
  kw5: number;
  kw6: number;
};

function KecamatanKWView() {
  const [rows, setRows] = useState<KWSummaryRow[]>([]);
  const [kecamatan, setKecamatan] = useState("");
  const [kw, setKw] = useState<"kw4" | "kw5" | "kw6">("kw4");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isConfigured) {
        setError("Koneksi database belum dikonfigurasi.");
        setLoading(false);
        return;
      }
      const { data, error: queryError } = await supabase
        .from("rekap_kw_kelurahan")
        .select("kecamatan,kelurahan,kw4,kw5,kw6")
        .order("kecamatan")
        .order("kelurahan");
      if (!active) return;
      if (queryError) setError("Data rekap KW belum tersedia. Silakan hubungi administrator SIMPATI.");
      else setRows((data ?? []) as KWSummaryRow[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = rows.filter((row) =>
    (!kecamatan || row.kecamatan === kecamatan) &&
    (!keyword || row.kelurahan.toLowerCase().includes(keyword.trim().toLowerCase()))
  );
  const total = filtered.reduce((sum, row) => sum + Number(row[kw] || 0), 0);
  const kwLabel = kw === "kw4" ? "KW 4" : kw === "kw5" ? "KW 5" : "KW 6";

  return (
    <section className="unmapped-card kw-public-card">
      <span className="unmapped-kicker">Informasi rekapitulasi bidang tanah</span>
      <h2>Jumlah KW Berdasarkan Kelurahan</h2>
      <p className="cari-sub">Pilih jenis KW dan kecamatan untuk melihat jumlah data pada setiap kelurahan.</p>
      <div className="kw-public-controls">
        <div className="kw-type-tabs" role="group" aria-label="Pilih jenis KW">
          <button type="button" className={kw === "kw4" ? "active" : ""} onClick={() => setKw("kw4")}>KW 4</button>
          <button type="button" className={kw === "kw5" ? "active" : ""} onClick={() => setKw("kw5")}>KW 5</button>
          <button type="button" className={kw === "kw6" ? "active" : ""} onClick={() => setKw("kw6")}>KW 6</button>
        </div>
        <select className="search-select" value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} aria-label="Pilih kecamatan">
          <option value="">Semua kecamatan</option>
          {wilayahBitung.map((area) => <option key={area.kecamatan} value={area.kecamatan}>{area.kecamatan}</option>)}
        </select>
        <input className="kw-public-search" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Cari kelurahan…" aria-label="Cari kelurahan" />
      </div>
      <div className="kw-public-total"><span>Total {kwLabel}{kecamatan ? ` Kecamatan ${kecamatan}` : " yang ditampilkan"}</span><strong>{total.toLocaleString("id-ID")}</strong></div>
      {error && <div className="unmapped-alert cari-alert">{error}</div>}
      {loading ? <p className="kw-public-loading"><LoaderCircle className="spin" size={16} /> Memuat rekap KW…</p> :
        <div className="kw-public-table-wrap">
          <table className="kw-public-table">
            <thead><tr><th>Wilayah / Kelurahan</th><th>{kwLabel}</th><th>Total KW 4–6</th></tr></thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={`${row.kecamatan}-${row.kelurahan}`}>
                  <th scope="row"><span>{row.kelurahan}</span><small>Kecamatan {row.kecamatan}</small></th>
                  <td>{Number(row[kw] || 0).toLocaleString("id-ID")}</td>
                  <td>{(Number(row.kw4 || 0) + Number(row.kw5 || 0) + Number(row.kw6 || 0)).toLocaleString("id-ID")}</td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={3}>{rows.length ? "Kelurahan tidak ditemukan." : "Belum ada rekap KW yang diunggah administrator."}</td></tr>}
            </tbody>
          </table>
        </div>
      }
      <p className="unmapped-note">Jumlah ditampilkan berdasarkan rekap terbaru yang diunggah administrator SIMPATI.</p>
    </section>
  );
}

function SearchContent() {
  const params = useSearchParams();
  const [input, setInput] = useState("");
  const [showKW, setShowKW] = useState(() => params.get("tab") === "kw");
  // Ikuti perubahan ?tab=kw saat berpindah lewat navbar (komponen yang sama tidak dibuat ulang).
  useEffect(() => { setShowKW(params.get("tab") === "kw"); }, [params]);
  const [kelurahan, setKelurahan] = useState(() => {
    const initial = params.get("kelurahan") ?? "";
    return wilayahBitung.some((w) => (w.kelurahan as readonly string[]).includes(initial)) ? initial : "";
  });
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [rows, setRows] = useState<Parcel[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const term = cleanTerm(input);
  // Data hanya muncul setelah pengunjung mengetik nama pemilik. Memilih kelurahan saja tidak membuka daftar data.
  const ready = term.length >= MIN_CHARS;

  // Pencarian langsung: jalan otomatis setiap kata kunci/filter berubah (dengan jeda singkat).
  useEffect(() => { setLimit(PAGE_SIZE); }, [term, kelurahan]);

  useEffect(() => {
    if (!ready) { setRows([]); setTotal(0); setError(""); setLoading(false); return; }
    if (!isConfigured) { setError("Koneksi database belum dikonfigurasi."); return; }
    const id = ++requestId.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      const { data, count, error: queryError } = await fetchRange(term, kelurahan, 0, limit - 1, true, true);
      if (id !== requestId.current) return; // abaikan respons usang
      if (queryError) { setError("Data belum dapat dimuat. Periksa tabel dan kebijakan akses database."); setRows([]); setTotal(0); }
      else { setError(""); setRows((data ?? []) as unknown as Parcel[]); setTotal(count ?? 0); }
      setLoading(false);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term, kelurahan, limit, ready]);

  async function downloadTable() {
    if (!kelurahan) return;
    setExporting(true); setError("");
    try {
      const all: Parcel[] = [];
      // Unduhan selalu memuat seluruh data kelurahan terpilih, tanpa memedulikan kata kunci pencarian.
      for (let from = 0; ; from += EXPORT_CHUNK) {
        const { data, error: queryError } = await fetchRange("", kelurahan, from, from + EXPORT_CHUNK - 1, false);
        if (queryError) throw new Error(queryError.message);
        const chunk = (data ?? []) as unknown as Parcel[];
        all.push(...chunk);
        if (chunk.length < EXPORT_CHUNK) break;
      }
      if (all.length === 0) { setError(`Belum ada data bidang tanah untuk kelurahan ${kelurahan}.`); return; }
      const ExcelJS = (await import("exceljs")).default;
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Tabel SIMPATI");
      sheet.columns = [
        { header: "No.", key: "no", width: 7 },
        { header: "Pemilik Pertama", key: "first", width: 32 },
        { header: "Pemilik Akhir", key: "last", width: 32 },
        { header: "Tahun Pembuatan", key: "year", width: 18 },
        { header: "Luas", key: "area", width: 14 },
        { header: "KW", key: "kw", width: 8 },
        { header: "Kelurahan", key: "kel", width: 22 },
        { header: "Kecamatan", key: "kec", width: 20 },
      ];
      all.forEach((r, i) => sheet.addRow({
        no: i + 1,
        first: r.first_owner ?? "",
        last: r.last_owner ?? "",
        year: r.measurement_year ?? "",
        area: r.land_area == null || r.land_area === "" ? "" : Number(r.land_area),
        kw: r.kw ?? "",
        kel: r.kelurahan,
        kec: r.kecamatan,
      }));
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF15304B" } };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const label = kelurahan.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      a.href = url; a.download = `Tabel-SIMPATI-${label}.xlsx`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(`Tabel gagal diunduh: ${e instanceof Error ? e.message : "terjadi kesalahan."}`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="unmapped-page"><div className="unmapped-container">
      <Link href="/" className="unmapped-back"><ArrowLeft size={16} /> Kembali ke Beranda</Link>

      <div className="search-view-switch" role="tablist" aria-label="Jenis informasi">
        <button type="button" role="tab" aria-selected={!showKW} className={!showKW ? "active" : ""} onClick={() => setShowKW(false)}>Cari bidang tanah</button>
        <button type="button" role="tab" aria-selected={showKW} className={showKW ? "active" : ""} onClick={() => setShowKW(true)}>Lihat jumlah KW per kelurahan</button>
      </div>

      {!showKW ? <>
      <section className="cari-card">
        <span className="unmapped-kicker">Informasi bidang tanah</span>
        <h1>Cari Bidang Tanah Belum Terpetakan</h1>
        <p className="cari-sub">Masukkan nama pemilik untuk melihat informasi bidangnya. Pilih kelurahan untuk mempersempit hasil atau mengunduh tabelnya.</p>

        <form className="cari-form" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
          <label className="cari-input">
            <Search size={22} />
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Contoh: nama pemilik" autoFocus aria-label="Nama pemilik" />
            {input && <button type="button" className="search-clear" onClick={() => setInput("")} aria-label="Hapus kata kunci"><X size={16} /></button>}
          </label>
          <button className="cari-button" type="submit">Cari <ArrowRight size={18} /></button>
        </form>

        <div className="cari-filters">
          <select className="search-select" value={kelurahan} onChange={(e) => setKelurahan(e.target.value)} aria-label="Pilih kelurahan">
            <option value="">Semua kelurahan</option>
            {wilayahBitung.map((w) => <optgroup key={w.kecamatan} label={`Kecamatan ${w.kecamatan}`}>{w.kelurahan.map((k) => <option key={k} value={k}>{k}</option>)}</optgroup>)}
          </select>
          <button type="button" className="btn search-download" onClick={downloadTable} disabled={!kelurahan || exporting}>
            {exporting ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />} Unduh tabel
          </button>
        </div>
        <p className="cari-hint">{kelurahan ? `Unduh tabel memuat seluruh data bidang di kelurahan ${kelurahan}, bukan hanya hasil pencarian.` : "Pilih kelurahan untuk mengaktifkan tombol Unduh tabel."}</p>
      </section>

      {error && <div className="unmapped-alert cari-alert">{error}</div>}

      {ready ? <section className="unmapped-card cari-results">
        <div className="search-meta" aria-live="polite">{loading ? <><LoaderCircle className="spin" size={14} /> Mencari…</> : <><strong>{total.toLocaleString("id-ID")}</strong> data ditemukan{kelurahan ? ` di ${kelurahan}` : ""}{total > rows.length ? `, menampilkan ${rows.length}` : ""}</>}</div>
        {!loading && !error && rows.length === 0 ? <div className="unmapped-empty">Tidak ada data yang cocok. Coba kata kunci lain.</div> :
          <ul className="search-results">
            {rows.map((r) => <li className="search-result" key={r.id}>
              <div className="search-result-top"><strong>Data bidang tanah</strong><span className="search-kw">{r.kw ? `KW ${r.kw}` : "KW belum tercatat"}</span></div>
              <p className="search-place">{r.kelurahan}, Kecamatan {r.kecamatan}</p>
              <dl>
                <div><dt>Pemilik pertama</dt><dd>{r.first_owner || "—"}</dd></div>
                <div><dt>Pemilik akhir</dt><dd>{r.last_owner || "—"}</dd></div>
                <div><dt>Tahun pembuatan</dt><dd>{r.measurement_year ?? "—"}</dd></div>
                <div><dt>Luas</dt><dd>{formatArea(r.land_area)}</dd></div>
              </dl>
            </li>)}
          </ul>}
        {rows.length < total && !loading && <button type="button" className="btn secondary search-more" onClick={() => setLimit((n) => n + PAGE_SIZE)}>Tampilkan lebih banyak</button>}
        <p className="unmapped-note">Informasi ditampilkan sesuai data yang dimasukkan dan diverifikasi administrator SIMPATI.</p>
      </section> : <p className="cari-empty">Ketik minimal 2 karakter nama pemilik untuk menampilkan hasil. Pilih kelurahan untuk mempersempit pencarian atau mengunduh tabelnya.</p>}
      </> : <KecamatanKWView />}
    </div></main>
  );
}

export default function PencarianPage() {
  return <><PublicNavbar /><Suspense fallback={null}><SearchContent /></Suspense></>;
}
