"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import Link from "next/link";
import ExcelJS from "exceljs";
import { ArrowLeft, Download, LoaderCircle, RefreshCw, Upload } from "lucide-react";
import { supabase, isConfigured } from "@/lib/supabase";
import { wilayahBitung } from "@/lib/kelurahan";

type Rekap = { id?: string; kecamatan: string; kw4: number; kw5: number; kw6: number; updated_at?: string };
const normalize = (v: unknown) => String(v ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const aliases: Record<string, string[]> = {
  kecamatan: ["kecamatan", "nama_kecamatan", "wilayah", "wilayah_kecamatan", "wilayah_madidir"],
  kw4: ["kw4", "kw_4", "kw_4_data", "kw_4_bidang"],
  kw5: ["kw5", "kw_5", "kw_5_data", "kw_5_bidang"],
  kw6: ["kw6", "kw_6", "kw_6_data", "kw_6_bidang"],
};
function cellValue(row: ExcelJS.Row, map: Map<string, number>, key: string) {
  const i = map.get(key); if (!i) return null;
  const v = row.getCell(i).value;
  if (v && typeof v === "object" && "result" in v) return (v as {result: unknown}).result;
  if (v && typeof v === "object" && "text" in v) return (v as {text: string}).text;
  return v;
}
const districts = wilayahBitung.map(x => x.kecamatan);

export default function AdminRekapKWPage() {
  const [session, setSession] = useState<any>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [rows, setRows] = useState<Rekap[]>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const { data, error: e } = await supabase.from("rekap_kw_kecamatan").select("*").order("kecamatan");
    if (e) setError(`Gagal memuat rekap KW: ${e.message}. Pastikan SQL rekap_kw_kecamatan.sql sudah dijalankan di Supabase.`);
    else setRows((data ?? []) as Rekap[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    async function check() {
      if (!isConfigured) { setError("Supabase belum dikonfigurasi."); setChecking(false); return; }
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      setSession(data.session);
      if (data.session) {
        const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", data.session.user.id).maybeSingle();
        if (alive) setAuthorized(role?.role === "admin");
      }
      if (alive) setChecking(false);
    }
    check();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => { setSession(s); if (!s) setAuthorized(false); });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);
  useEffect(() => { if (authorized) load(); }, [authorized, load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(r => !q || r.kecamatan.toLowerCase().includes(q));
  }, [rows, query]);

  async function downloadTemplate() {
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet("Rekap KW Kecamatan");
    ws.columns = [
      { header: "Nama Kecamatan", key: "kecamatan", width: 28 },
      { header: "KW 4", key: "kw4", width: 14 },
      { header: "KW 5", key: "kw5", width: 14 },
      { header: "KW 6", key: "kw6", width: 14 },
    ];
    districts.forEach(kecamatan => ws.addRow({ kecamatan, kw4: 0, kw5: 0, kw6: 0 }));
    ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF397FB8" } };
    ws.views = [{ state: "frozen", ySplit: 1 }]; ws.autoFilter = { from: "A1", to: "D1" };
    const buf = await wb.xlsx.writeBuffer(); const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "Template-Rekap-KW-Kecamatan-SIMPATI.xlsx"; a.click(); URL.revokeObjectURL(url);
  }

  async function importExcel(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
    setImporting(true); setNotice(""); setError("");
    try {
      if (!/\.(xlsx|xlsm)$/i.test(file.name)) throw new Error("Pilih file Excel .xlsx atau .xlsm.");
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
      const ws = wb.worksheets[0]; if (!ws || ws.rowCount < 2) throw new Error("Sheet pertama kosong atau belum memiliki baris data.");
      const map = new Map<string, number>();
      ws.getRow(1).eachCell((c, i) => { const h = normalize(c.value); for (const [key, names] of Object.entries(aliases)) if (names.includes(h)) map.set(key, i); });
      for (const key of ["kecamatan", "kw4", "kw5", "kw6"]) if (!map.has(key)) throw new Error(`Kolom ${key === "kecamatan" ? "Nama Kecamatan" : key.toUpperCase()} tidak ditemukan. Gunakan template SIMPATI.`);
      const valid: Rekap[] = []; const problems: string[] = [];
      for (let n = 2; n <= ws.rowCount; n++) {
        const row = ws.getRow(n); if (!row.hasValues) continue;
        const name = String(cellValue(row, map, "kecamatan") ?? "").trim();
        if (!name) { problems.push(`Baris ${n}: nama kecamatan kosong.`); continue; }
        const district = districts.find(d => d.toLowerCase() === name.toLowerCase());
        if (!district) { problems.push(`Baris ${n}: kecamatan "${name}" tidak dikenal di Kota Bitung.`); continue; }
        const values = (["kw4", "kw5", "kw6"] as const).map(key => {
          const raw = String(cellValue(row, map, key) ?? "0").trim().replace(/\s/g, "").replace(",", ".");
          return raw === "" ? 0 : Number(raw);
        });
        if (values.some(v => !Number.isFinite(v) || v < 0)) { problems.push(`Baris ${n}: nilai KW harus angka nol atau lebih.`); continue; }
        valid.push({ kecamatan: district, kw4: values[0], kw5: values[1], kw6: values[2] });
      }
      if (!valid.length) throw new Error(`Tidak ada baris valid untuk diimpor. ${problems.slice(0, 5).join(" ")}`);
      const { error: upsertError } = await supabase.from("rekap_kw_kecamatan").upsert(valid, { onConflict: "kecamatan" });
      if (upsertError) throw new Error(upsertError.message);
      await load();
      setNotice(`${valid.length} kecamatan berhasil diimpor/diperbarui.${problems.length ? ` ${problems.length} baris dilewati: ${problems.slice(0, 4).join(" ")}` : ""}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal membaca file Excel."); }
    finally { setImporting(false); }
  }

  if (checking) return <main className="kw-admin-page"><div className="kw-admin-wrap">Memeriksa akses administrator…</div></main>;
  if (!session) return <main className="kw-admin-page"><div className="kw-admin-wrap"><h1>Masuk administrator diperlukan</h1><p>Silakan masuk melalui dashboard SIMPATI.</p><Link className="btn" href="/admin">Buka login admin</Link></div></main>;
  if (!authorized) return <main className="kw-admin-page"><div className="kw-admin-wrap"><h1>Akses ditolak</h1><p>Akun ini tidak memiliki role administrator.</p><Link className="btn secondary" href="/admin">Kembali ke dashboard</Link></div></main>;

  const total = (r: Rekap) => Number(r.kw4) + Number(r.kw5) + Number(r.kw6);
  return <main className="kw-admin-page"><div className="kw-admin-wrap">
    <Link href="/admin" className="kw-back"><ArrowLeft size={16}/> Kembali ke Dashboard</Link>
    <header className="kw-admin-heading"><div><span>Panel administrator SIMPATI</span><h1>Rekap KW Kecamatan</h1><p>Impor dan perbarui rekap KW 4, KW 5, dan KW 6 untuk setiap kecamatan.</p></div><button className="btn secondary small" onClick={load} disabled={loading}><RefreshCw size={15}/> Perbarui</button></header>
    {error && <div className="kw-alert error">{error}</div>}{notice && <div className="kw-alert success">{notice}</div>}
    <section className="kw-admin-card"><h2>Impor data Excel</h2><p>Kolom yang dibutuhkan: Nama Kecamatan, KW 4, KW 5, dan KW 6. Jika kecamatan sudah ada, nilainya akan diperbarui, bukan dibuat ganda.</p>
      <div className="kw-actions"><button className="btn secondary" onClick={downloadTemplate}><Download size={16}/> Unduh template Excel</button><label className="btn" htmlFor="kw-excel"><Upload size={16}/>{importing ? "Memproses…" : "Pilih file Excel"}<input id="kw-excel" type="file" accept=".xlsx,.xlsm" onChange={importExcel} disabled={importing} hidden/></label></div>
    </section>
    <section className="kw-admin-card"><div className="kw-table-heading"><div><h2>Data rekap tersimpan</h2><p>{rows.length} kecamatan tersimpan · Total KW: {rows.reduce((s,r)=>s+total(r),0).toLocaleString("id-ID")}</p></div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari kecamatan…" aria-label="Cari kecamatan"/></div>
      {loading ? <p><LoaderCircle className="spin" size={16}/> Memuat data…</p> : <div className="kw-table-scroll"><table className="kw-table"><thead><tr><th>Wilayah / Kecamatan</th><th>KW 4</th><th>KW 5</th><th>KW 6</th><th>Total</th></tr></thead><tbody>
        {filtered.map(r=><tr key={r.kecamatan}><th scope="row">{r.kecamatan}</th><td>{Number(r.kw4).toLocaleString("id-ID")}</td><td>{Number(r.kw5).toLocaleString("id-ID")}</td><td>{Number(r.kw6).toLocaleString("id-ID")}</td><td><strong>{total(r).toLocaleString("id-ID")}</strong></td></tr>)}
        {!filtered.length && <tr><td colSpan={5}>Belum ada data. Impor file Excel untuk mulai mengisi rekap.</td></tr>}
      </tbody></table></div>}
    </section>
  </div></main>;
}
