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
    for (const area of wilayahBitung) {
      const sheet = workbook.addWorksheet(area.kecamatan.slice(0, 31));
      sheet.columns = [
        { header: `Wilayah / ${area.kecamatan}`, key: "kelurahan", width: 30 },
        { header: "KW 4", key: "kw4", width: 14 },
        { header: "KW 5", key: "kw5", width: 14 },
        { header: "KW 6", key: "kw6", width: 14 },
        { header: "Total", key: "total", width: 14 },
      ];
      area.kelurahan.forEach((kelurahan) => sheet.addRow({
        kelurahan, kw4: 0, kw5: 0, kw6: 0,
        total: { formula: `SUM(B${sheet.rowCount + 1}:D${sheet.rowCount + 1})` },
      }));
      sheet.getRow(1).font = { bold: true, color: { argb: "FF102E48" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5A9BD0" } };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      sheet.autoFilter = { from: "A1", to: `E${sheet.rowCount}` };
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "Template-Rekap-KW-Kelurahan-SIMPATI.xlsx"; a.click();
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
      const validRows: Array<{ kecamatan: string; kelurahan: string; kw4: number; kw5: number; kw6: number }> = [];
      const problems: string[] = [];
      const seen = new Set<string>();

      for (const sheet of workbook.worksheets) {
        if (sheet.rowCount < 2) continue;
        const header = String(sheet.getRow(1).getCell(1).value ?? "").trim();
        const matchHeader = header.match(/wilayah\s*\/\s*(.+)$/i);
        const sheetDistrict = wilayahBitung.find((w) =>
          w.kecamatan.toLowerCase() === sheet.name.trim().toLowerCase()
        );
        const headerDistrictName = matchHeader?.[1].trim() ?? "";
        const normalizedDistrictName = headerDistrictName.toLowerCase().replace(/[^a-z]/g, "");
        const headerDistrict = wilayahBitung.find((w) => {
          const normalized = w.kecamatan.toLowerCase().replace(/[^a-z]/g, "");
          return normalized === normalizedDistrictName ||
            (normalizedDistrictName === "artembaga" && normalized === "aertembaga");
        });
        const district = headerDistrict ?? sheetDistrict;
        if (!district) {
          problems.push(`Sheet "${sheet.name}": kecamatan tidak dikenali. Gunakan nama sheet kecamatan atau judul "Wilayah / Nama Kecamatan".`);
          continue;
        }

        const headers = new Map<string, number>();
        sheet.getRow(1).eachCell((cell, col) => {
          const normalized = normalizeHeader(cell.value);
          if (["kw4", "kw_4"].includes(normalized)) headers.set("kw4", col);
          if (["kw5", "kw_5"].includes(normalized)) headers.set("kw5", col);
          if (["kw6", "kw_6"].includes(normalized)) headers.set("kw6", col);
        });
        if (!headers.has("kw4") || !headers.has("kw5") || !headers.has("kw6")) {
          problems.push(`Sheet "${sheet.name}": kolom KW 4, KW 5, dan KW 6 wajib tersedia.`);
          continue;
        }

        for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
          const row = sheet.getRow(rowNumber);
          if (!row.hasValues) continue;
          const kelurahanInput = String(row.getCell(1).value ?? "").trim();
          if (!kelurahanInput) continue;
          const matchedKelurahan = district.kelurahan.find((name) =>
            name.toLowerCase() === kelurahanInput.toLowerCase()
          ) ?? kelurahanInput;
          const values = (["kw4", "kw5", "kw6"] as const).map((key) => {
            const raw = row.getCell(headers.get(key)!).value;
            const value = raw == null || String(raw).trim() === "" ? 0 : Number(String(raw).replace(/\s/g, "").replace(",", "."));
            return value;
          });
          if (values.some((value) => !Number.isInteger(value) || value < 0)) {
            problems.push(`Sheet "${sheet.name}", baris ${rowNumber}: jumlah KW harus bilangan bulat nol atau lebih.`);
            continue;
          }
          const identity = `${district.kecamatan}|${matchedKelurahan}`.toLowerCase();
          if (seen.has(identity)) {
            problems.push(`Data ganda: ${matchedKelurahan}, Kecamatan ${district.kecamatan}. Baris duplikat dilewati.`);
            continue;
          }
          seen.add(identity);
          validRows.push({
            kecamatan: district.kecamatan,
            kelurahan: matchedKelurahan,
            kw4: values[0], kw5: values[1], kw6: values[2],
          });
        }
      }

      if (!validRows.length) {
        throw new Error(`Tidak ada baris valid untuk diimpor. ${problems.slice(0, 5).join(" ")}`);
      }
      const { error: upsertError } = await supabase
        .from("rekap_kw_kelurahan")
        .upsert(validRows, { onConflict: "kecamatan,kelurahan" });
      if (upsertError) throw new Error(`Gagal menyimpan ke Supabase: ${upsertError.message}`);
      setImportReport(`${validRows.length} data kelurahan berhasil disimpan atau diperbarui.${problems.length ? ` ${problems.length} baris dilewati. ${problems.slice(0, 5).join(" ")}` : ""}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "File Excel gagal diproses.");
    } finally {
      setImporting(false);
    }
  }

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
          <div className="parcel-admin-card-title"><div><h2>Impor rekap KW dari Excel</h2><p>Unggah data jumlah KW 4, KW 5, dan KW 6 untuk setiap kelurahan.</p></div></div>
          <div className="parcel-import-actions">
            <label className="btn" htmlFor="parcel-excel-file"><Upload size={16} /> {importing ? "Memproses…" : "Pilih file Excel"}<input id="parcel-excel-file" type="file" accept=".xlsx,.xlsm" onChange={importExcel} disabled={importing} hidden /></label>
            <button type="button" className="btn secondary" onClick={downloadTemplate}><Download size={16} /> Unduh template Excel</button>
          </div>
          <p className="parcel-admin-help">Format setiap sheet: <b>Wilayah / Nama Kecamatan</b>, <b>KW 4</b>, <b>KW 5</b>, <b>KW 6</b>, dan <b>Total</b>. Setiap baris berisi nama kelurahan. Total dihitung otomatis dari KW 4 + KW 5 + KW 6. Template menyediakan sheet untuk seluruh kecamatan di Kota Bitung. Data akan diperbarui jika kecamatan dan kelurahan sudah pernah diunggah.</p>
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
