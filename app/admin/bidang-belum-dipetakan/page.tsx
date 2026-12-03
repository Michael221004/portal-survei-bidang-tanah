"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ExcelJS from "exceljs";
import {
  ArrowLeft, Check, Download, LoaderCircle, Pencil,
  Plus, RefreshCw, Search, Trash2, Upload, X,
} from "lucide-react";
import { supabase, isConfigured } from "@/lib/supabase";
import { wilayahBitung } from "@/lib/kelurahan";

type Parcel = {
  id: string;
  kecamatan: string;
  kelurahan: string;
  land_area: number | string | null;
  measurement_year: number | null;
  owner_name: string | null;
  kw: number | null;
  first_owner: string | null;
  last_owner: string | null;
  is_mapped: boolean;
  created_at?: string;
};

type FormValues = {
  kecamatan: string;
  kelurahan: string;
  land_area: string;
  measurement_year: string;
  kw: string;
  first_owner: string;
  last_owner: string;
  is_mapped: boolean;
};

const emptyForm: FormValues = {
  kecamatan: "", kelurahan: "", land_area: "", measurement_year: "",
  kw: "", first_owner: "", last_owner: "", is_mapped: false,
};

const normalizeHeader = (value: unknown) =>
  String(value ?? "").trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

const headerAliases: Record<string, string[]> = {
  kecamatan: ["kecamatan", "nama_kecamatan"],
  kelurahan: ["kelurahan", "desa", "desa_kelurahan", "nama_kelurahan"],
  land_area: ["land_area", "luas", "luas_tanah", "luas_bidang", "luas_m2", "luas_bukan_luas_peta"],
  measurement_year: ["measurement_year", "tahun", "tahun_pembuatan", "tahun_surat_ukur", "tahun_ukur"],
  kw: ["kw", "kualitas_data"],
  first_owner: ["first_owner", "pemilik_pertama"],
  last_owner: ["last_owner", "pemilik_akhir", "owner_name", "nama_pemilik", "nama", "pemilik"],
  is_mapped: ["is_mapped", "sudah_dipetakan", "status_pemetaan"],
};

function getCell(row: ExcelJS.Row, headers: Map<string, number>, key: string) {
  const index = headers.get(key);
  if (!index) return null;
  const value = row.getCell(index).value;
  if (value && typeof value === "object" && "text" in value) return (value as { text: string }).text;
  if (value && typeof value === "object" && "result" in value) return (value as { result: unknown }).result;
  return value;
}

function parseBoolean(value: unknown) {
  const v = String(value ?? "").trim().toLowerCase();
  return ["true", "1", "ya", "yes", "sudah", "dipetakan"].includes(v);
}

export default function AdminUnmappedParcelsPage() {
  const [session, setSession] = useState<any>(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [rows, setRows] = useState<Parcel[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("belum");
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState("");

  const kelurahanOptions = useMemo(
    () => wilayahBitung.find((w) => w.kecamatan === form.kecamatan)?.kelurahan ?? [],
    [form.kecamatan]
  );

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("unmapped_land_parcels")
      .select("id,kecamatan,kelurahan,land_area,measurement_year,owner_name,kw,first_owner,last_owner,is_mapped,created_at")
      .order("created_at", { ascending: false });
    if (queryError) setError(`Gagal memuat data: ${queryError.message}`);
    else setRows((data ?? []) as Parcel[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    let alive = true;
    async function checkAccess() {
      if (!isConfigured) { setError("Supabase belum dikonfigurasi."); setChecking(false); return; }
      const { data: authData } = await supabase.auth.getSession();
      if (!alive) return;
      const currentSession = authData.session;
      setSession(currentSession);
      if (!currentSession) { setChecking(false); return; }
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles").select("role")
        .eq("user_id", currentSession.user.id).maybeSingle();
      if (!alive) return;
      if (roleError || roleData?.role !== "admin") {
        setError("Akses ditolak. Halaman ini hanya dapat dibuka oleh administrator SIMPATI.");
        setAuthorized(false);
      } else {
        setAuthorized(true);
      }
      setChecking(false);
    }
    checkAccess();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) setAuthorized(false);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (authorized) loadRows();
  }, [authorized, loadRows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery = !q || [
        row.kecamatan, row.kelurahan, row.first_owner ?? "", row.last_owner ?? "", row.owner_name ?? "",
        row.land_area ?? "", row.measurement_year ?? "", row.kw ? `kw ${row.kw}` : "",
      ].join(" ").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "semua"
        || (statusFilter === "belum" && !row.is_mapped)
        || (statusFilter === "sudah" && row.is_mapped);
      return matchesQuery && matchesStatus;
    });
  }, [rows, query, statusFilter]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function saveParcel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(""); setError("");
    if (!form.kecamatan || !form.kelurahan) {
      setError("Pilih kecamatan dan kelurahan terlebih dahulu."); return;
    }
    const area = form.land_area.trim() ? Number(form.land_area.replace(",", ".")) : null;
    const year = form.measurement_year.trim() ? Number(form.measurement_year) : null;
    if (area !== null && (!Number.isFinite(area) || area < 0)) {
      setError("Luas tanah harus berupa angka nol atau lebih."); return;
    }
    if (year !== null && (!Number.isInteger(year) || year < 1800 || year > 2100)) {
      setError("Tahun pembuatan harus berupa bilangan bulat antara 1800–2100."); return;
    }
    const kw = form.kw ? Number(form.kw) : null;
    if (kw !== null && (!Number.isInteger(kw) || kw < 1 || kw > 6)) {
      setError("KW harus berupa angka 1–6."); return;
    }
    setSaving(true);
    const payload = {
      kecamatan: form.kecamatan,
      kelurahan: form.kelurahan,
      land_area: area,
      measurement_year: year,
      kw,
      first_owner: form.first_owner.trim() || null,
      last_owner: form.last_owner.trim() || null,
      owner_name: form.last_owner.trim() || null, // disinkronkan agar kompatibel dengan data lama
      is_mapped: form.is_mapped,
    };
    const result = editingId
      ? await supabase.from("unmapped_land_parcels").update(payload).eq("id", editingId)
      : await supabase.from("unmapped_land_parcels").insert(payload);
    if (result.error) setError(`Data gagal disimpan: ${result.error.message}`);
    else { setMessage(editingId ? "Data berhasil diperbarui." : "Data berhasil ditambahkan."); resetForm(); await loadRows(); }
    setSaving(false);
  }

  function startEdit(row: Parcel) {
    setEditingId(row.id);
    setForm({
      kecamatan: row.kecamatan, kelurahan: row.kelurahan,
      land_area: row.land_area == null ? "" : String(row.land_area),
      measurement_year: row.measurement_year == null ? "" : String(row.measurement_year),
      kw: row.kw == null ? "" : String(row.kw),
      first_owner: row.first_owner ?? "", last_owner: row.last_owner ?? row.owner_name ?? "", is_mapped: row.is_mapped,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteParcel(row: Parcel) {
    if (!window.confirm(`Hapus data bidang tanah ${row.kelurahan} atas nama ${row.last_owner || row.first_owner || row.owner_name || "tanpa nama"}?`)) return;
    setError(""); setMessage("");
    const { error: deleteError } = await supabase.from("unmapped_land_parcels").delete().eq("id", row.id);
    if (deleteError) setError(`Data gagal dihapus: ${deleteError.message}`);
    else { setMessage("Data berhasil dihapus."); await loadRows(); }
  }

  async function toggleMapped(row: Parcel) {
    setError(""); setMessage("");
    const { error: updateError } = await supabase.from("unmapped_land_parcels")
      .update({ is_mapped: !row.is_mapped }).eq("id", row.id);
    if (updateError) setError(`Status gagal diubah: ${updateError.message}`);
    else { setMessage(row.is_mapped ? "Status dikembalikan menjadi belum dipetakan." : "Bidang ditandai sudah dipetakan dan tidak lagi tampil di daftar publik."); await loadRows(); }
  }

  async function downloadTemplate() {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Data Bidang");
    sheet.columns = [
      { header: "kecamatan", key: "kecamatan", width: 22 },
      { header: "kelurahan", key: "kelurahan", width: 26 },
      { header: "luas_tanah", key: "land_area", width: 16 },
      { header: "tahun_pembuatan", key: "measurement_year", width: 20 },
      { header: "kw", key: "kw", width: 8 },
      { header: "pemilik_pertama", key: "first_owner", width: 28 },
      { header: "pemilik_akhir", key: "last_owner", width: 28 },
      { header: "sudah_dipetakan", key: "is_mapped", width: 20 },
    ];
    sheet.addRow({ kecamatan: "Madidir", kelurahan: "Madidir Ure", land_area: 120.5, measurement_year: 2018, kw: 5, first_owner: "Contoh Pemilik Pertama", last_owner: "Contoh Pemilik Akhir", is_mapped: "tidak" });
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF15304B" } };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "Template-Impor-Bidang-Tanah-SIMPATI.xlsx"; a.click();
    URL.revokeObjectURL(url);
  }

  async function importExcel(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImportReport(""); setMessage(""); setError(""); setImporting(true);
    try {
      if (!/\.(xlsx|xlsm)$/i.test(file.name)) throw new Error("Gunakan file Excel .xlsx atau .xlsm.");
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const sheet = workbook.worksheets[0];
      if (!sheet || sheet.rowCount < 2) throw new Error("Sheet pertama kosong atau tidak memiliki baris data.");
      const headerRow = sheet.getRow(1);
      const headers = new Map<string, number>();
      headerRow.eachCell((cell, col) => {
        const normalized = normalizeHeader(cell.value);
        for (const [key, aliases] of Object.entries(headerAliases)) {
          if (aliases.includes(normalized)) headers.set(key, col);
        }
      });
      if (!headers.has("kelurahan")) throw new Error("Kolom kelurahan wajib ada. Gunakan template Excel SIMPATI.");
      const validRows: Array<Omit<Parcel, "id" | "created_at">> = [];
      const problems: string[] = [];
      for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
        const row = sheet.getRow(rowNumber);
        if (!row.hasValues) continue;
        const kelurahan = String(getCell(row, headers, "kelurahan") ?? "").trim();
        if (!kelurahan) { problems.push(`Baris ${rowNumber}: kelurahan kosong.`); continue; }
        const matchedArea = wilayahBitung.find((w) => w.kelurahan.some((k) => k.toLowerCase() === kelurahan.toLowerCase()));
        if (!matchedArea) { problems.push(`Baris ${rowNumber}: kelurahan "${kelurahan}" tidak ditemukan dalam daftar wilayah.`); continue; }
        const providedKecamatan = String(getCell(row, headers, "kecamatan") ?? "").trim();
        if (providedKecamatan && providedKecamatan.toLowerCase() !== matchedArea.kecamatan.toLowerCase()) {
          problems.push(`Baris ${rowNumber}: kecamatan tidak cocok dengan kelurahan ${kelurahan}.`); continue;
        }
        const rawArea = getCell(row, headers, "land_area");
        const areaText = String(rawArea ?? "").trim().replace(/\s/g, "").replace(",", ".");
        const area = areaText ? Number(areaText) : null;
        if (area !== null && (!Number.isFinite(area) || area < 0)) { problems.push(`Baris ${rowNumber}: luas tanah tidak valid.`); continue; }
        const rawYear = getCell(row, headers, "measurement_year");
        const yearText = String(rawYear ?? "").trim();
        const year = yearText ? Number(yearText) : null;
        if (year !== null && (!Number.isInteger(year) || year < 1800 || year > 2100)) { problems.push(`Baris ${rowNumber}: tahun pembuatan tidak valid.`); continue; }
        const rawKw = String(getCell(row, headers, "kw") ?? "").trim().replace(/^kw\s*/i, "");
        const kw = rawKw ? Number(rawKw) : null;
        if (kw !== null && (!Number.isInteger(kw) || kw < 1 || kw > 6)) { problems.push(`Baris ${rowNumber}: KW harus angka 1–6.`); continue; }
        const lastOwner = String(getCell(row, headers, "last_owner") ?? "").trim() || null;
        validRows.push({
          kecamatan: matchedArea.kecamatan, kelurahan: matchedArea.kelurahan.find((k) => k.toLowerCase() === kelurahan.toLowerCase())!,
          land_area: area, measurement_year: year,
          kw, first_owner: String(getCell(row, headers, "first_owner") ?? "").trim() || null,
          last_owner: lastOwner, owner_name: lastOwner,
          is_mapped: parseBoolean(getCell(row, headers, "is_mapped")),
        });
      }
      if (validRows.length === 0) {
        setImportReport(`Tidak ada data yang dapat diimpor. ${problems.slice(0, 8).join(" ")}`);
      } else {
        let inserted = 0;
        for (let i = 0; i < validRows.length; i += 100) {
          const batch = validRows.slice(i, i + 100);
          const { error: insertError } = await supabase.from("unmapped_land_parcels").insert(batch);
          if (insertError) throw new Error(`Gagal menyimpan batch data: ${insertError.message}. ${inserted} baris sebelumnya sudah tersimpan.`);
          inserted += batch.length;
        }
        await loadRows();
        setImportReport(`${inserted} baris berhasil diimpor.${problems.length ? ` ${problems.length} baris dilewati karena kesalahan. Contoh: ${problems.slice(0, 6).join(" ")}` : " Semua baris valid."}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan saat membaca file Excel.");
    } finally {
      setImporting(false);
    }
  }

  if (checking) return <main className="parcel-admin-page"><div className="parcel-admin-container">Memeriksa akses administrator…</div></main>;
  if (!session) return <main className="parcel-admin-page"><div className="parcel-admin-container"><h1>Silakan masuk sebagai administrator</h1><p>Masuk melalui halaman admin SIMPATI terlebih dahulu.</p><Link className="btn" href="/admin">Buka halaman login admin</Link></div></main>;
  if (!authorized) return <main className="parcel-admin-page"><div className="parcel-admin-container"><h1>Akses tidak tersedia</h1><p>{error || "Akun ini tidak memiliki hak administrator."}</p><Link className="btn secondary" href="/admin">Kembali ke dashboard</Link></div></main>;

  return (
    <main className="parcel-admin-page">
      <div className="parcel-admin-container">
        <div className="parcel-admin-bar"><Link href="/" className="parcel-admin-brand" aria-label="SIMPATI Bitung - Beranda"><span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" width={40} height={40} /></span><span><strong>SIMPATI BITUNG</strong><small>Panel administrator</small></span></Link></div>
        <Link href="/admin" className="parcel-admin-back"><ArrowLeft size={16} /> Kembali ke Dashboard</Link>
        <header className="parcel-admin-heading">
          <div><span className="parcel-admin-kicker">Panel administrator SIMPATI</span><h1>Kelola Bidang Tanah</h1><p>Tambah, perbarui, impor, dan kelola status bidang tanah yang belum dipetakan.</p></div>
          <button className="btn secondary small" onClick={loadRows} disabled={loading}><RefreshCw size={15} /> Perbarui</button>
        </header>

        {error && <div className="parcel-admin-alert error">{error}</div>}
        {message && <div className="parcel-admin-alert success">{message}</div>}

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>{editingId ? "Edit data bidang tanah" : "Tambah bidang tanah"}</h2><p>Isi data bidang tanah satu per satu.</p></div>{editingId && <button className="btn secondary small" type="button" onClick={resetForm}><X size={15} /> Batal edit</button>}</div>
          <form className="parcel-admin-form" onSubmit={saveParcel}>
            <label>Kecamatan<select required value={form.kecamatan} onChange={(e) => setForm({ ...form, kecamatan: e.target.value, kelurahan: "" })}><option value="">Pilih kecamatan</option>{wilayahBitung.map((w) => <option key={w.kecamatan} value={w.kecamatan}>{w.kecamatan}</option>)}</select></label>
            <label>Kelurahan<select required value={form.kelurahan} disabled={!form.kecamatan} onChange={(e) => setForm({ ...form, kelurahan: e.target.value })}><option value="">Pilih kelurahan</option>{kelurahanOptions.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
            <label>Luas (m²) — bukan luas peta<input type="text" inputMode="decimal" placeholder="Contoh: 120,50" value={form.land_area} onChange={(e) => setForm({ ...form, land_area: e.target.value })} /></label>
            <label>Tahun pembuatan<input type="number" min="1800" max="2100" placeholder="Contoh: 2018" value={form.measurement_year} onChange={(e) => setForm({ ...form, measurement_year: e.target.value })} /></label>
            <label>KW<select value={form.kw} onChange={(e) => setForm({ ...form, kw: e.target.value })}><option value="">Pilih KW</option>{[4, 5, 6].map((n) => <option key={n} value={n}>KW {n}</option>)}</select></label>
            <label>Pemilik pertama<input type="text" placeholder="Nama pemilik pertama" value={form.first_owner} onChange={(e) => setForm({ ...form, first_owner: e.target.value })} /></label>
            <label>Pemilik akhir<input type="text" placeholder="Nama pemilik akhir" value={form.last_owner} onChange={(e) => setForm({ ...form, last_owner: e.target.value })} /></label>
            <label className="parcel-admin-check"><input type="checkbox" checked={form.is_mapped} onChange={(e) => setForm({ ...form, is_mapped: e.target.checked })} /> Sudah dipetakan</label>
            <div className="parcel-admin-form-actions"><button className="btn" type="submit" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{editingId ? "Simpan perubahan" : "Tambah data"}</button></div>
          </form>
        </section>

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Impor dari Excel</h2><p>Unggah file .xlsx. Data akan diperiksa sebelum dimasukkan ke Supabase.</p></div></div>
          <div className="parcel-import-actions">
            <label className="btn" htmlFor="parcel-excel-file"><Upload size={16} /> {importing ? "Memproses…" : "Pilih file Excel"}<input id="parcel-excel-file" type="file" accept=".xlsx,.xlsm" onChange={importExcel} disabled={importing} hidden /></label>
            <button type="button" className="btn secondary" onClick={downloadTemplate}><Download size={16} /> Unduh template Excel</button>
          </div>
          <p className="parcel-admin-help">Kolom yang dikenali: <b>kecamatan</b>, <b>kelurahan</b>, <b>tahun_pembuatan</b>, <b>luas_tanah</b>, <b>kw</b> (4–6), <b>pemilik_pertama</b>, <b>pemilik_akhir</b>, dan <b>sudah_dipetakan</b>. Kolom kelurahan wajib; kecamatan akan dicocokkan otomatis dari daftar SIMPATI. Data dimulai dari baris kedua.</p>
          {importReport && <div className="parcel-admin-alert success">{importReport}</div>}
        </section>

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Daftar bidang tanah</h2><p>{rows.length} data tersimpan di database.</p></div><span className="parcel-admin-total">{filteredRows.length} ditampilkan</span></div>
          <div className="parcel-admin-toolbar">
            <label className="parcel-admin-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama pemilik, kecamatan, kelurahan…" /></label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="belum">Belum dipetakan</option><option value="sudah">Sudah dipetakan</option><option value="semua">Semua status</option></select>
          </div>
          {loading ? <div className="parcel-admin-empty"><LoaderCircle className="spin" /> Memuat data…</div> : filteredRows.length === 0 ? <div className="parcel-admin-empty">Belum ada data yang sesuai.</div> : (
            <div className="parcel-admin-table-wrap"><table className="parcel-admin-table"><thead><tr><th>No.</th><th>Kecamatan / Kelurahan</th><th>Tahun pembuatan</th><th>Luas (m²)</th><th>KW</th><th>Pemilik pertama</th><th>Pemilik akhir</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
              {filteredRows.map((row, index) => <tr key={row.id}><td>{index + 1}</td><td><b>{row.kelurahan}</b><small>{row.kecamatan}</small></td><td>{row.measurement_year ?? "—"}</td><td>{row.land_area == null ? "—" : Number(row.land_area).toLocaleString("id-ID")}</td><td>{row.kw ?? "—"}</td><td>{row.first_owner || "—"}</td><td>{row.last_owner || row.owner_name || "—"}</td><td><span className={`parcel-status ${row.is_mapped ? "mapped" : "unmapped"}`}>{row.is_mapped ? "Sudah dipetakan" : "Belum dipetakan"}</span></td><td><div className="parcel-row-actions"><button title="Edit data" onClick={() => startEdit(row)}><Pencil size={15} /></button><button title={row.is_mapped ? "Tandai belum dipetakan" : "Tandai sudah dipetakan"} onClick={() => toggleMapped(row)}><Check size={15} /></button><button title="Hapus data" className="danger" onClick={() => deleteParcel(row)}><Trash2 size={15} /></button></div></td></tr>)}
            </tbody></table></div>
          )}
        </section>
        <p className="parcel-admin-privacy">Nama pemilik merupakan data pribadi. Pastikan publikasi nama pada halaman umum telah memperoleh dasar kewenangan dan persetujuan yang sesuai.</p>
      </div>
    </main>
  );
}
