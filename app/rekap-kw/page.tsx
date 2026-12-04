"use client";

import { useEffect, useMemo, useState } from "react";
import PublicNavbar from "@/components/PublicNavbar";
import { supabase, isConfigured } from "@/lib/supabase";
import { Search, RefreshCw } from "lucide-react";

type Rekap = { kecamatan: string; kw4: number; kw5: number; kw6: number };
export default function RekapKWPage() {
  const [rows, setRows] = useState<Rekap[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true); setError("");
    if (!isConfigured) { setError("Data belum tersedia karena koneksi database belum dikonfigurasi."); setLoading(false); return; }
    const { data, error: e } = await supabase.from("rekap_kw_kecamatan").select("kecamatan,kw4,kw5,kw6").order("kecamatan");
    if (e) setError("Data rekap belum dapat dimuat. Silakan hubungi administrator SIMPATI.");
    else setRows((data ?? []) as Rekap[]);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => { const q=query.trim().toLowerCase(); return rows.filter(r=>!q || r.kecamatan.toLowerCase().includes(q)); },[rows,query]);
  const sum = (key: "kw4"|"kw5"|"kw6") => filtered.reduce((s,r)=>s+Number(r[key]||0),0);
  const total = (r: Rekap) => Number(r.kw4||0)+Number(r.kw5||0)+Number(r.kw6||0);
  return <><PublicNavbar/><main className="kw-public-page"><div className="kw-public-wrap">
    <div className="kw-public-intro"><span>DATA INFORMASI SIMPATI</span><h1>Rekapitulasi KW Bidang Tanah</h1><p>Informasi jumlah data KW 4, KW 5, dan KW 6 berdasarkan kecamatan di Kota Bitung.</p></div>
    <section className="kw-public-panel">
      <div className="kw-public-toolbar"><label><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama kecamatan…" aria-label="Cari nama kecamatan"/></label><button type="button" className="btn secondary small" onClick={load} disabled={loading}><RefreshCw size={15}/> Perbarui</button></div>
      <div className="kw-summary"><div><span>Jumlah kecamatan</span><strong>{filtered.length}</strong></div><div><span>Total KW 4</span><strong>{sum("kw4").toLocaleString("id-ID")}</strong></div><div><span>Total KW 5</span><strong>{sum("kw5").toLocaleString("id-ID")}</strong></div><div><span>Total KW 6</span><strong>{sum("kw6").toLocaleString("id-ID")}</strong></div></div>
      {error && <p className="kw-alert error">{error}</p>}
      {loading ? <p className="kw-loading">Memuat data rekap…</p> : <div className="kw-table-scroll"><table className="kw-table kw-public-table"><thead><tr><th>Wilayah / Kecamatan</th><th>KW 4</th><th>KW 5</th><th>KW 6</th><th>Total</th></tr></thead><tbody>
        {filtered.map(r=><tr key={r.kecamatan}><th scope="row">{r.kecamatan}</th><td>{Number(r.kw4).toLocaleString("id-ID")}</td><td>{Number(r.kw5).toLocaleString("id-ID")}</td><td>{Number(r.kw6).toLocaleString("id-ID")}</td><td><strong>{total(r).toLocaleString("id-ID")}</strong></td></tr>)}
        {!filtered.length && <tr><td colSpan={5}>{rows.length ? "Kecamatan tidak ditemukan." : "Data rekap belum diunggah oleh administrator."}</td></tr>}
      </tbody><tfoot><tr><th>Total keseluruhan</th><td>{sum("kw4").toLocaleString("id-ID")}</td><td>{sum("kw5").toLocaleString("id-ID")}</td><td>{sum("kw6").toLocaleString("id-ID")}</td><td><strong>{filtered.reduce((s,r)=>s+total(r),0).toLocaleString("id-ID")}</strong></td></tr></tfoot></table></div>}
      <p className="kw-disclaimer">Data ditampilkan berdasarkan pembaruan terakhir yang dilakukan administrator SIMPATI.</p>
    </section>
  </div></main></>;
}
