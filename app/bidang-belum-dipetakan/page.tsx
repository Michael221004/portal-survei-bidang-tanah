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
  surat_ukur?: string | null;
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


const cellRaw = (value: unknown): unknown => {
  if (value && typeof value === "object") {
    const item = value as { result?: unknown; text?: string; richText?: Array<{ text: string }> };
    if (item.result !== undefined) return item.result;
    if (item.text !== undefined) return item.text;
    if (item.richText) return item.richText.map((part) => part.text).join("");
  }
  return value;
};

const compactName = (value: unknown) => String(cellRaw(value) ?? "")
  .trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]/g, "");

const districtAliases: Record<string, string> = {
  aertembaga: "Aertembaga", artembaga: "Aertembaga",
  girian: "Girian", grian: "Girian",
  matuari: "Matuari",
  ranowulu: "Ranowulu", ronowulu: "Ranowulu",
  madidir: "Madidir", maesa: "Maesa",
  lembehutara: "Lembeh Utara", lembeutara: "Lembeh Utara",
  lembehselatan: "Lembeh Selatan", lembeheselatan: "Lembeh Selatan", lembeselatan: "Lembeh Selatan",
};

function levenshtein(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length];
}

function resolveDistrict(value: unknown) {
  const key = compactName(value).replace(/^wilayah/, "");
  const direct = districtAliases[key];
  if (direct) return wilayahBitung.find((item) => item.kecamatan === direct);
  return wilayahBitung.find((item) => compactName(item.kecamatan) === key);
}

function resolveKelurahan(value: unknown, district?: (typeof wilayahBitung)[number]) {
  const key = compactName(value);
  if (!key) return null;
  const list = district
    ? district.kelurahan.map((name) => ({ name, kecamatan: district.kecamatan }))
    : wilayahBitung.flatMap((item) =>
        item.kelurahan.map((name) => ({ name, kecamatan: item.kecamatan }))
      );
  const exact = list.find((item) => compactName(item.name) === key);
  if (exact) return exact;

  const ranked = list.map((item) => ({
    ...item,
    distance: levenshtein(key, compactName(item.name)),
  })).sort((a, b) => a.distance - b.distance);
  const best = ranked[0];
  // Koreksi typo ringan saja; jangan menebak jika ada lebih dari satu nama yang sama dekat.
  if (best && best.distance <= (key.length >= 10 ? 2 : 1)
      && (!ranked[1] || ranked[1].distance > best.distance)) return best;
  return null;
}

function readCount(value: unknown) {
  const raw = cellRaw(value);
  if (raw === null || raw === undefined || String(raw).trim() === "") return 0;
  if (typeof raw === "number") return raw;
  const text = String(raw).trim().replace(/\s/g, "");
  // Angka hitungan memakai format bilangan bulat; dukung pemisah ribuan Indonesia.
  const normalized = /^\d{1,3}(\.\d{3})+$/.test(text) ? text.replace(/\./g, "") : text.replace(",", ".");
  return Number(normalized);
}

function isKwHeader(value: unknown, kw: 4 | 5 | 6) {
  const h = compactName(value);
  return h === `kw${kw}` || h === `kw${kw}bidang` || h === `kw${kw}data`;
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
  const [detailKecamatan, setDetailKecamatan] = useState("");
  const [detailKelurahan, setDetailKelurahan] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [sheetSaving, setSheetSaving] = useState(false);
  const [sheetStatus, setSheetStatus] = useState("");
  const [csvUrl, setCsvUrl] = useState("");
  const [csvTesting, setCsvTesting] = useState(false);
  const [csvResult, setCsvResult] = useState<any>(null);
  const [syncKecamatan, setSyncKecamatan] = useState("");
  const [syncKelurahan, setSyncKelurahan] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncReport, setSyncReport] = useState("");
  const [syncError, setSyncError] = useState("");
  const [autoSyncing, setAutoSyncing] = useState(false);
  const [autoSyncReport, setAutoSyncReport] = useState("");
  const [autoSyncError, setAutoSyncError] = useState("");
  const [lastSync, setLastSync] = useState<{ last_synced_at: string | null; last_sync_source: string | null; last_sync_status: string | null; last_sync_message: string | null } | null>(null);
  const syncKelurahanOptions = useMemo(() => wilayahBitung.find((w) => w.kecamatan === syncKecamatan)?.kelurahan ?? [], [syncKecamatan]);
  const detailKelurahanOptions = useMemo(() => wilayahBitung.find((w) => w.kecamatan === detailKecamatan)?.kelurahan ?? [], [detailKecamatan]);

  const kelurahanOptions = useMemo(
    () => wilayahBitung.find((w) => w.kecamatan === form.kecamatan)?.kelurahan ?? [],
    [form.kecamatan]
  );

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("unmapped_land_parcels")
      .select("id,surat_ukur,kecamatan,kelurahan,land_area,measurement_year,owner_name,kw,first_owner,last_owner,is_mapped,created_at")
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
    if (!authorized) return;
    loadRows();
    supabase.from("google_sheets_config").select("spreadsheet_url,kecamatan,kelurahan").eq("id", "main").maybeSingle()
      .then(({ data, error: configError }) => {
        if (configError) setSheetStatus("Tabel konfigurasi belum tersedia. Jalankan SQL setup yang disertakan dalam paket proyek.");
        else if (data?.spreadsheet_url) { setSheetUrl(data.spreadsheet_url); setCsvUrl((prev) => prev || data.spreadsheet_url); if (data.kecamatan) setSyncKecamatan(data.kecamatan); if (data.kelurahan) setSyncKelurahan(data.kelurahan); }
      });
  }, [authorized, loadRows]);

  const loadLastSync = useCallback(async () => {
    const { data, error: statusError } = await supabase
      .from("google_sheets_config")
      .select("last_synced_at,last_sync_source,last_sync_status,last_sync_message")
      .eq("id", "main")
      .maybeSingle();
    if (!statusError && data) setLastSync(data);
  }, []);

  useEffect(() => {
    if (authorized) loadLastSync();
  }, [authorized, loadLastSync]);

  // Tombol sinkronisasi otomatis: menjalankan proses yang sama dengan jadwal 5 menit
  // (memakai link, kecamatan, dan kelurahan yang sudah tersimpan).
  async function runAutoSyncNow() {
    setAutoSyncReport(""); setAutoSyncError("");
    const confirmed = window.confirm("Jalankan sinkronisasi otomatis sekarang? Data pada kelurahan yang tersimpan akan disamakan dengan spreadsheet, dan baris yang sudah tidak ada di spreadsheet akan dihapus dari pencarian.");
    if (!confirmed) return;
    setAutoSyncing(true);
    try {
      const { data: authData } = await supabase.auth.getSession();
      const token = authData.session?.access_token;
      if (!token) throw new Error("Sesi login berakhir. Masuk kembali sebagai admin.");
      const response = await fetch("/api/google-sheets/sync", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sinkronisasi gagal.");
      await loadRows();
      setAutoSyncReport(`Sinkronisasi selesai untuk ${result.kelurahan}, Kecamatan ${result.kecamatan}: ${Number(result.upserted).toLocaleString("id-ID")} baris ditambahkan/diperbarui dan ${Number(result.deleted).toLocaleString("id-ID")} baris dihapus karena sudah tidak ada di spreadsheet.${result.issues?.length ? ` Catatan: ${result.issues.slice(0, 5).join(" | ")}` : ""}`);
    } catch (e) {
      setAutoSyncError(e instanceof Error ? e.message : "Sinkronisasi gagal.");
    } finally {
      setAutoSyncing(false);
      await loadLastSync();
    }
  }

  async function testCsvConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCsvTesting(true); setCsvResult(null);
    try {
      const response = await fetch("/api/google-sheets/test", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: csvUrl.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Uji koneksi gagal.");
      setCsvResult(result);
    } catch (e) {
      setCsvResult({ error: e instanceof Error ? e.message : "Uji koneksi gagal." });
    } finally { setCsvTesting(false); }
  }

  async function syncFromGoogleSheets() {
    setSyncReport(""); setSyncError("");
    if (!syncKecamatan || !syncKelurahan) { setSyncError("Pilih kecamatan dan kelurahan tujuan terlebih dahulu."); return; }
    if (!csvUrl.trim()) { setSyncError("Simpan link Google Sheets utama terlebih dahulu."); return; }
    if (sheetUrl.trim() !== csvUrl.trim()) { setSyncError("Link berubah. Klik Simpan link spreadsheet terlebih dahulu sebelum memperbarui data."); return; }
    const confirmed = window.confirm(`Sinkronisasi penuh ${syncKelurahan}, Kecamatan ${syncKecamatan}? Data bidang tanah pada lokasi ini yang sudah tidak ada di spreadsheet akan dihapus dari database dan tidak tampil lagi di pencarian.`);
    if (!confirmed) return;
    setSyncing(true);
    try {
      const sheetMatch = csvUrl.trim().match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      if (!sheetMatch) throw new Error("Link harus berupa URL Google Sheets yang valid.");
      const { error: configError } = await supabase.from("google_sheets_config").upsert({
        id: "main", spreadsheet_url: csvUrl.trim(), spreadsheet_id: sheetMatch[1],
        kecamatan: syncKecamatan, kelurahan: syncKelurahan, updated_at: new Date().toISOString(),
      }, { onConflict: "id" });
      if (configError) throw new Error(`Gagal menyimpan konfigurasi otomatis: ${configError.message}`);
      const response = await fetch("/api/google-sheets/rows", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: csvUrl.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sinkronisasi gagal.");
      if ((result.issues ?? []).some((issue: string) => /tidak ada Nomor_Hak/i.test(issue))) {
        throw new Error("Ada baris spreadsheet tanpa Nomor_Hak. Sinkronisasi dibatalkan agar data yang masih ada tidak terhapus keliru. Periksa baris yang dilaporkan lalu coba lagi.");
      }
      const items = result.items as Array<{
        nomor_hak: string; surat_ukur: string | null; land_area: number | null;
        measurement_year: number | null; kw: number | null; first_owner: string | null; last_owner: string | null;
      }>;
      if (!items.length) throw new Error("Tidak ada baris data yang terbaca dari sheet.");
      // Full sync dijalankan dalam satu transaksi melalui RPC Supabase:
      // upsert baris terbaru lalu hapus baris sumber yang sudah tidak ada di sheet.
      // Fungsi SQL memverifikasi role admin dan tidak mengubah is_mapped.
      const payload = items.map((item) => ({
        ...item,
        kecamatan: syncKecamatan,
        kelurahan: syncKelurahan,
        owner_name: item.last_owner || item.first_owner,
      }));
      const { data: syncResult, error: syncRpcError } = await supabase.rpc("sync_google_sheet_parcels_full", {
        p_kecamatan: syncKecamatan,
        p_kelurahan: syncKelurahan,
        p_items: payload,
      });
      if (syncRpcError) {
        const hint = /function .* does not exist|Could not find the function/i.test(syncRpcError.message)
          ? " Jalankan supabase/google_sheets_full_sync.sql di Supabase SQL Editor terlebih dahulu." : "";
        throw new Error(`${syncRpcError.message}.${hint}`);
      }
      const done = Number(syncResult?.upserted ?? payload.length);
      const removed = Number(syncResult?.deleted ?? 0);
      await loadRows();
      setSyncReport(`Sinkronisasi penuh ${syncKelurahan}, Kecamatan ${syncKecamatan} selesai: ${done.toLocaleString("id-ID")} baris ditambahkan/diperbarui dan ${removed.toLocaleString("id-ID")} baris yang sudah tidak ada di spreadsheet dihapus dari daftar pencarian. ${result.issues?.length ? `Catatan: ${result.issues.slice(0, 5).join(" | ")}` : ""}`);
    } catch (e) {
      setSyncError(e instanceof Error ? e.message : "Sinkronisasi gagal.");
    } finally { setSyncing(false); }
  }

  async function saveSpreadsheetLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSheetStatus("");
    const match = sheetUrl.trim().match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (!match) { setSheetStatus("Link tidak valid. Masukkan URL Google Sheets yang lengkap."); return; }
    setSheetSaving(true);
    const { error: saveError } = await supabase.from("google_sheets_config").upsert({
      id: "main", spreadsheet_url: sheetUrl.trim(), spreadsheet_id: match[1], kecamatan: syncKecamatan || null, kelurahan: syncKelurahan || null, updated_at: new Date().toISOString(),
    }, { onConflict: "id" });
    setSheetSaving(false);
    if (!saveError) setCsvUrl(sheetUrl.trim());
    setSheetStatus(saveError ? `Gagal menyimpan link: ${saveError.message}` : "Link Google Sheets berhasil disimpan. Sumber data di bagian sinkronisasi telah diperbarui.");
  }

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

  const normalizeDetailHeader = (value: unknown) => normalizeHeader(cellRaw(value));

  function parseDetailNumber(value: unknown): number | null {
    const raw = cellRaw(value);
    if (raw === null || raw === undefined || String(raw).trim() === "") return null;
    if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
    const text = String(raw).trim().replace(/\s/g, "");
    const normalized = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)
      ? text.replace(/\./g, "").replace(",", ".")
      : text.replace(",", ".");
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  }

  async function importDetailExcel(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(""); setMessage(""); setImportReport("");
    if (!detailKecamatan || !detailKelurahan) {
      setError("Pilih kecamatan dan kelurahan tujuan sebelum mengunggah Excel.");
      return;
    }
    setImporting(true);
    try {
      if (!/\.xlsx$/i.test(file.name)) throw new Error("Gunakan file Excel berformat .xlsx.");
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const parsed: Array<{
        surat_ukur: string | null; kecamatan: string; kelurahan: string; land_area: number | null;
        measurement_year: number | null; kw: number | null; first_owner: string | null;
        last_owner: string | null; owner_name: string | null; is_mapped: boolean;
      }> = [];
      const issues: string[] = [];
      const seen = new Set<string>();
      const aliases: Record<string, string[]> = {
        surat: ["surat_ukur", "nomor_surat_ukur", "no_surat_ukur", "suratukur", "nomor_su", "no_su"],
        area: ["luas", "luas_tanah", "luas_bidang", "area"],
        kw: ["kw", "jenis_kw", "kualitas_data"],
        first: ["pemilik_pertama", "pemilik_awal", "nama_pemilik_pertama", "first_owner"],
        last: ["pemilik_akhir", "pemilik_terakhir", "nama_pemilik", "nama_pemilik_akhir", "last_owner", "pemegang_hak"],
        year: ["kolom_1", "tahun", "tahun_surat_ukur", "tahun_pembuatan", "measurement_year"],
      };
      let foundHeader = false;
      for (const sheet of workbook.worksheets) {
        for (let headerNo = 1; headerNo <= Math.min(sheet.rowCount, 20); headerNo++) {
          const headers: Record<string, number> = {};
          sheet.getRow(headerNo).eachCell((cell, col) => {
            const key = normalizeDetailHeader(cell.value);
            for (const [field, names] of Object.entries(aliases)) {
              if (names.includes(key)) headers[field] = col;
            }
          });
          // Header dianggap valid jika setidaknya dua kolom data dikenali.
          // Surat ukur dan pemilik akhir bukan lagi kolom wajib.
          if (Object.keys(headers).length < 1) continue;
          foundHeader = true;
          for (let rowNo = headerNo + 1; rowNo <= sheet.rowCount; rowNo++) {
            const row = sheet.getRow(rowNo);
            const get = (field: string) => headers[field] ? cellRaw(row.getCell(headers[field]).value) : null;
            const surat = String(get("surat") ?? "").trim();
            const last = String(get("last") ?? "").trim();
            const first = String(get("first") ?? "").trim();
            const area = parseDetailNumber(get("area"));
            const yearValue = parseDetailNumber(get("year"));
            const kwText = String(get("kw") ?? "").toUpperCase().replace(/\s/g, "");
            const kwMatch = kwText.match(/(?:KW)?([456])/);
            const kw = kwMatch ? Number(kwMatch[1]) : null;

            // Lewati hanya baris yang seluruh kolom data sumbernya kosong.
            // Nilai yang tidak valid tetap membuat baris dipertahankan; kolomnya dikosongkan.
            const sourceValues = [surat, last, first, get("area"), get("year"), get("kw")];
            if (sourceValues.every((value) => value === null || value === undefined || String(value).trim() === "")) continue;

            // Hanya nomor surat ukur yang cukup kuat untuk deduplikasi otomatis.
            // Tanpa nomor surat, jangan menghapus baris karena pemilik/luas bisa sama.
            const key = surat ? surat.toLowerCase().replace(/\s+/g, "") : "";
            if (key && seen.has(key)) { issues.push(`${sheet.name} baris ${rowNo}: nomor surat ukur duplikat dalam file (${surat}).`); continue; }
            if (key) seen.add(key);
            const yearFromSurat = surat.match(/(?:19|20)\d{2}\s*$/)?.[0];
            const year = yearValue ?? (yearFromSurat ? Number(yearFromSurat) : null);
            let safeArea = area;
            let safeYear = year;
            if (safeArea !== null && safeArea < 0) { issues.push(`${sheet.name} baris ${rowNo}: luas negatif dikosongkan.`); safeArea = null; }
            if (safeYear !== null && (!Number.isInteger(safeYear) || safeYear < 1800 || safeYear > 2100)) { issues.push(`${sheet.name} baris ${rowNo}: tahun tidak valid dan dikosongkan.`); safeYear = null; }
            if (get("kw") && kw === null) issues.push(`${sheet.name} baris ${rowNo}: jenis KW tidak dikenali dan dikosongkan.`);
            parsed.push({ surat_ukur: surat || null, kecamatan: detailKecamatan, kelurahan: detailKelurahan,
              land_area: safeArea, measurement_year: safeYear, kw, first_owner: first || null,
              last_owner: last || null, owner_name: last || first || null, is_mapped: false });
          }
          break;
        }
      }
      if (!foundHeader) throw new Error("Header kolom Excel tidak dikenali. Pastikan baris judul memuat minimal satu nama kolom standar seperti Surat_Ukur, Luas, KW, Pemilik_Pertama, Pemilik_Akhir, atau Tahun.");
      if (!parsed.length) throw new Error("Tidak ada baris valid untuk diimpor. Periksa isi Excel dan laporan kesalahan.");

      // Hindari duplikat pada data yang sudah ada untuk kelurahan terpilih.
      const { data: existing, error: existingError } = await supabase.from("unmapped_land_parcels")
        .select("id,surat_ukur,first_owner,last_owner,land_area,measurement_year,kw").eq("kecamatan", detailKecamatan).eq("kelurahan", detailKelurahan);
      if (existingError) throw new Error(`Tidak dapat memeriksa data tersimpan di database: ${existingError.message}`);
      const existingByKey = new Map<string, string>();
      (existing ?? []).forEach((r: any) => {
        if (r.surat_ukur) existingByKey.set(String(r.surat_ukur).toLowerCase().replace(/\s+/g, ""), String(r.id));
      });
      let inserted = 0, updated = 0, skipped = 0;
      for (const item of parsed) {
        const importKey = item.surat_ukur ? item.surat_ukur.toLowerCase().replace(/\s+/g, "") : "";
        const existingId = importKey ? existingByKey.get(importKey) : undefined;
        const result = existingId
          ? await supabase.from("unmapped_land_parcels").update(item).eq("id", existingId)
          : await supabase.from("unmapped_land_parcels").insert(item);
        if (result.error) { skipped++; issues.push(`${item.surat_ukur}: ${result.error.message}`); }
        else if (existingId) updated++;
        else inserted++;
      }
      await loadRows();
      setImportReport(`Impor ${detailKelurahan}, Kecamatan ${detailKecamatan} selesai. ${inserted} data baru ditambahkan, ${updated} data diperbarui, ${skipped} gagal. ${issues.length ? `Catatan: ${issues.slice(0, 8).join(" | ")}` : "Semua baris berhasil diproses."}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "File Excel gagal diproses.");
    } finally { setImporting(false); }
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

      const collected = new Map<string, { kecamatan: string; kelurahan: string; kw4: number; kw5: number; kw6: number }>();
      const problems: string[] = [];
      let detectedBlocks = 0;

      const addRecord = (district: (typeof wilayahBitung)[number] | undefined, kelurahanValue: unknown,
        kw4Value: unknown, kw5Value: unknown, kw6Value: unknown, location: string) => {
        const kelurahanText = String(cellRaw(kelurahanValue) ?? "").trim();
        if (!kelurahanText) return;
        // Utamakan pencocokan dalam kecamatan pada judul blok. Jika tidak cocok,
        // cari secara global agar nama kelurahan yang ditempatkan di blok kecamatan
        // yang keliru tetap dapat diarahkan ke kecamatan master yang benar.
        const resolvedInDistrict = resolveKelurahan(kelurahanText, district);
        const resolved = resolvedInDistrict ?? resolveKelurahan(kelurahanText);
        const resolvedDistrict = resolved
          ? wilayahBitung.find((item) => item.kecamatan === resolved.kecamatan)
          : undefined;
        const finalDistrict = resolvedDistrict ?? district;
        if (!finalDistrict) {
          problems.push(`${location}: kecamatan untuk kelurahan "${kelurahanText}" tidak dapat dikenali.`);
          return;
        }
        // Bila nama kelurahan belum ada di daftar master, simpan nama dari Excel apa adanya.
        // Ini menjaga baris agregat/variasi nama resmi agar tidak hilang saat impor.
        const finalKelurahan = resolved?.name ?? kelurahanText;
        const values = [kw4Value, kw5Value, kw6Value].map(readCount);
        if (values.some((value) => !Number.isInteger(value) || value < 0)) {
          problems.push(`${location}: nilai KW harus bilangan bulat nol atau lebih.`);
          return;
        }
        const key = `${finalDistrict.kecamatan}|${compactName(finalKelurahan)}`.toLowerCase();
        if (collected.has(key)) {
          // Jika Excel memuat blok kecamatan yang sama lebih dari sekali, data pertama dipakai.
          problems.push(`${location}: data ganda ${finalKelurahan} (${finalDistrict.kecamatan}) dilewati; data kemunculan pertama dipakai.`);
          return;
        }
        collected.set(key, {
          kecamatan: finalDistrict.kecamatan, kelurahan: finalKelurahan,
          kw4: values[0], kw5: values[1], kw6: values[2],
        });
      };

      for (const sheet of workbook.worksheets) {
        if (sheet.rowCount < 2) continue;
        const sheetDistrict = resolveDistrict(sheet.name);

        // Format blok mendatar: "Wilayah / Nama Kecamatan" diikuti kolom KW 4, KW 5, KW 6.
        // Header dapat berada di baris mana pun dalam 15 baris pertama.
        for (let headerRowNo = 1; headerRowNo <= sheet.rowCount; headerRowNo++) {
          const headerRow = sheet.getRow(headerRowNo);
          headerRow.eachCell((headerCell, startCol) => {
            const heading = String(cellRaw(headerCell.value) ?? "").trim();
            const match = heading.match(/^wilayah\s*\/\s*(.+)$/i);
            if (!match) return;
            const district = resolveDistrict(match[1]);
            if (!district) {
              problems.push(`Sheet "${sheet.name}", sel ${headerCell.address}: nama kecamatan "${match[1]}" belum dikenali.`);
              return;
            }
            let kwCols: { kw4: number; kw5: number; kw6: number } | null = null;
            for (let col = startCol + 1; col <= Math.min(startCol + 5, sheet.columnCount); col++) {
              const h = sheet.getRow(headerRowNo).getCell(col).value;
              if (isKwHeader(h, 4)) (kwCols ??= { kw4: 0, kw5: 0, kw6: 0 }).kw4 = col;
              if (isKwHeader(h, 5)) (kwCols ??= { kw4: 0, kw5: 0, kw6: 0 }).kw5 = col;
              if (isKwHeader(h, 6)) (kwCols ??= { kw4: 0, kw5: 0, kw6: 0 }).kw6 = col;
            }
            if (!kwCols?.kw4 || !kwCols.kw5 || !kwCols.kw6) return;
            detectedBlocks++;
            for (let rowNo = headerRowNo + 1; rowNo <= sheet.rowCount; rowNo++) {
              const row = sheet.getRow(rowNo);
              const name = row.getCell(startCol).value;
              const nameText = String(cellRaw(name) ?? "").trim();
              // Satu kolom dapat berisi blok kecamatan lain di bagian bawah sheet.
              if (/^wilayah\s*\//i.test(nameText)) break;
              if (!nameText) continue;
              addRecord(district, name, row.getCell(kwCols.kw4).value, row.getCell(kwCols.kw5).value,
                row.getCell(kwCols.kw6).value, `Sheet "${sheet.name}" baris ${rowNo}`);
            }
          });
        }

        // Format tabel tegak: Kecamatan | Kelurahan | KW 4 | KW 5 | KW 6.
        // Bisa berada di sheet bernama kecamatan atau memiliki kolom kecamatan sendiri.
        for (let headerRowNo = 1; headerRowNo <= Math.min(sheet.rowCount, 15); headerRowNo++) {
          const headerRow = sheet.getRow(headerRowNo);
          const columns: Record<string, number> = {};
          headerRow.eachCell((cell, col) => {
            const h = normalizeHeader(cellRaw(cell.value));
            if (["kecamatan", "nama_kecamatan", "wilayah"].includes(h)) columns.kecamatan = col;
            if (["kelurahan", "nama_kelurahan", "desa_kelurahan"].includes(h)) columns.kelurahan = col;
            if (isKwHeader(cell.value, 4)) columns.kw4 = col;
            if (isKwHeader(cell.value, 5)) columns.kw5 = col;
            if (isKwHeader(cell.value, 6)) columns.kw6 = col;
          });
          if (!columns.kelurahan || !columns.kw4 || !columns.kw5 || !columns.kw6) continue;
          detectedBlocks++;
          for (let rowNo = headerRowNo + 1; rowNo <= sheet.rowCount; rowNo++) {
            const row = sheet.getRow(rowNo);
            const district = columns.kecamatan
              ? resolveDistrict(row.getCell(columns.kecamatan).value) ?? sheetDistrict
              : sheetDistrict;
            addRecord(district, row.getCell(columns.kelurahan).value,
              row.getCell(columns.kw4).value, row.getCell(columns.kw5).value, row.getCell(columns.kw6).value,
              `Sheet "${sheet.name}" baris ${rowNo}`);
          }
        }

        // Format template lama: judul "Wilayah / Kecamatan" di A1 dan kolom KW di baris berikutnya.
        if (sheetDistrict && detectedBlocks === 0) {
          for (let headerRowNo = 1; headerRowNo <= Math.min(sheet.rowCount, 15); headerRowNo++) {
            const headerRow = sheet.getRow(headerRowNo);
            const cols: number[] = [];
            headerRow.eachCell((cell, col) => { if (isKwHeader(cell.value, 4) || isKwHeader(cell.value, 5) || isKwHeader(cell.value, 6)) cols.push(col); });
            if (cols.length < 3) continue;
            const firstCol = Math.max(1, Math.min(...cols) - 1);
            for (let rowNo = headerRowNo + 1; rowNo <= sheet.rowCount; rowNo++) {
              const row = sheet.getRow(rowNo);
              addRecord(sheetDistrict, row.getCell(firstCol).value, row.getCell(cols[0]).value,
                row.getCell(cols[1]).value, row.getCell(cols[2]).value, `Sheet "${sheet.name}" baris ${rowNo}`);
            }
            break;
          }
        }
      }

      const validRows = [...collected.values()];
      if (!validRows.length) {
        throw new Error(`Tidak ada baris valid yang dapat dikenali. Pastikan setiap blok memiliki judul "Wilayah / Nama Kecamatan" dan kolom KW 4, KW 5, KW 6, atau gunakan kolom Kecamatan, Kelurahan, KW 4, KW 5, KW 6. ${problems.slice(0, 8).join(" ")}`);
      }

      const { error: upsertError } = await supabase
        .from("rekap_kw_kelurahan")
        .upsert(validRows, { onConflict: "kecamatan,kelurahan" });
      if (upsertError) throw new Error(`Gagal menyimpan ke Supabase: ${upsertError.message}`);
      setImportReport(`${validRows.length} data kelurahan berhasil disimpan atau diperbarui dari ${detectedBlocks} blok/tabel yang terdeteksi.${problems.length ? ` Catatan: ${problems.length} baris/entri dilewati. ${problems.slice(0, 6).join(" ")}` : ""}`);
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
            <label>Luas tertulis pada dokumen (m²)<input type="text" inputMode="decimal" placeholder="Contoh: 120,50" value={form.land_area} onChange={(e) => setForm({ ...form, land_area: e.target.value })} /></label>
            <label>Tahun pembuatan<input type="number" min="1800" max="2100" placeholder="Contoh: 2018" value={form.measurement_year} onChange={(e) => setForm({ ...form, measurement_year: e.target.value })} /></label>
            <label>KW<select value={form.kw} onChange={(e) => setForm({ ...form, kw: e.target.value })}><option value="">Pilih KW</option>{[4, 5, 6].map((n) => <option key={n} value={n}>KW {n}</option>)}</select></label>
            <label>Pemilik pertama<input type="text" placeholder="Nama pemilik pertama" value={form.first_owner} onChange={(e) => setForm({ ...form, first_owner: e.target.value })} /></label>
            <label>Pemilik akhir<input type="text" placeholder="Nama pemilik akhir" value={form.last_owner} onChange={(e) => setForm({ ...form, last_owner: e.target.value })} /></label>
            <label className="parcel-admin-check"><input type="checkbox" checked={form.is_mapped} onChange={(e) => setForm({ ...form, is_mapped: e.target.checked })} /> Sudah dipetakan</label>
            <div className="parcel-admin-form-actions"><button className="btn" type="submit" disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{editingId ? "Simpan perubahan" : "Tambah data"}</button></div>
          </form>
        </section>

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Hubungkan Google Sheets bidang tanah</h2><p>Masukkan link spreadsheet utama. Data pada sheet ini nantinya menjadi sumber daftar bidang tanah yang belum dipetakan.</p></div></div>
          <form className="parcel-admin-form" onSubmit={saveSpreadsheetLink}>
            <label style={{ gridColumn: "1 / -1" }}>Link Google Sheets
              <input type="url" required value={sheetUrl} onChange={(e) => setSheetUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." />
            </label>
            <div className="parcel-import-actions" style={{ gridColumn: "1 / -1" }}>
              <button className="btn" type="submit" disabled={sheetSaving}>{sheetSaving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />} {sheetSaving ? "Menyimpan…" : "Simpan link spreadsheet"}</button>
              <button className="btn secondary" type="button" onClick={syncFromGoogleSheets} disabled={syncing || !csvUrl.trim() || sheetUrl.trim() !== csvUrl.trim()}>{syncing ? <LoaderCircle className="spin" size={16} /> : <RefreshCw size={16} />} {syncing ? "Menyinkronkan…" : "Sinkronkan data"}</button>
              {sheetUrl && <a className="btn secondary" href={sheetUrl} target="_blank" rel="noreferrer noopener">Buka Google Sheets</a>}
            </div>
          </form>
          <p className="parcel-admin-help">Link utama disimpan di Supabase. Bagian sinkronisasi di bawah menggunakan link tersimpan ini sebagai sumber data; pilih kecamatan dan kelurahan tujuan sebelum memperbarui data.</p>
          {sheetStatus && <div className="parcel-admin-alert">{sheetStatus}</div>}
          <div className="parcel-admin-card-title" style={{ marginTop: 22 }}><div><h2>Uji koneksi &amp; sinkronkan per kelurahan</h2><p>Sumber link di bagian ini otomatis mengikuti link utama yang disimpan di atas. Pilih kecamatan dan kelurahan tujuan, lalu uji atau perbarui data dari spreadsheet tersebut.</p></div></div>
          <form className="parcel-admin-form" onSubmit={testCsvConnection}>
            <label style={{ gridColumn: "1 / -1" }}>Link tab Google Sheets
              <input type="url" value={csvUrl} readOnly placeholder="Link sumber akan diambil dari konfigurasi yang disimpan di atas" />
            </label>
            <label>Kecamatan tujuan<select value={syncKecamatan} onChange={(e) => { setSyncKecamatan(e.target.value); setSyncKelurahan(""); }}><option value="">Pilih kecamatan</option>{wilayahBitung.map((w) => <option key={w.kecamatan} value={w.kecamatan}>{w.kecamatan}</option>)}</select></label>
            <label>Kelurahan tujuan<select value={syncKelurahan} disabled={!syncKecamatan} onChange={(e) => setSyncKelurahan(e.target.value)}><option value="">Pilih kelurahan</option>{syncKelurahanOptions.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
            <div className="parcel-import-actions" style={{ gridColumn: "1 / -1" }}>
              <button className="btn secondary" type="submit" disabled={csvTesting || !csvUrl.trim()}>{csvTesting ? <LoaderCircle className="spin" size={16} /> : <RefreshCw size={16} />} {csvTesting ? "Menguji koneksi…" : "Uji koneksi"}</button>
              <button className="btn" type="button" onClick={syncFromGoogleSheets} disabled={syncing || !csvUrl.trim()}>{syncing ? <LoaderCircle className="spin" size={16} /> : <Upload size={16} />} {syncing ? "Menyinkronkan…" : "Sinkronkan & samakan data"}</button>
            </div>
          </form>
          {csvResult?.error && <div className="parcel-admin-alert">Koneksi gagal: {csvResult.error}</div>}
          {csvResult?.success && <div className="parcel-admin-alert" style={{ borderColor: "#65a30d" }}>
            <b>{csvResult.message}</b><p>Baris data terbaca: {Number(csvResult.totalRows).toLocaleString("id-ID")} (dengan tahun dari surat ukur: {Number(csvResult.withYear).toLocaleString("id-ID")})</p>
            <p>Jumlah per KW: {Object.entries(csvResult.kwCounts ?? {}).map(([k, v]) => `${k}: ${v}`).join(", ") || "—"}</p>
            {csvResult.missingColumns?.length > 0 && <p>Kolom tidak ditemukan (akan kosong): {csvResult.missingColumns.join(", ")}</p>}
            <p><b>Contoh hasil baca:</b> {(csvResult.sample ?? []).map((r: any) => `${r.first_owner ?? "—"} / ${r.last_owner ?? "—"} / ${r.land_area ?? "—"} m² / KW ${r.kw ?? "—"} / ${r.measurement_year ?? "—"}`).join("  •  ") || "Tidak ada baris contoh"}</p>
            <small>Pilih kecamatan dan kelurahan, lalu klik &quot;Sinkronkan&quot; agar data tampil di halaman pencarian publik.</small>
          </div>}
          {syncError && <div className="parcel-admin-alert">{syncError}</div>}
          {syncReport && <div className="parcel-admin-alert success">{syncReport}</div>}
          <p className="parcel-admin-help">Halaman publik hanya menampilkan pemilik pertama, pemilik akhir, luas, KW, dan tahun (diambil dari akhir Surat_Ukur, mis. GS.02062/1981 → 1981). Kolom lain pada sheet tidak disimpan. Sinkronisasi penuh menyamakan data dengan spreadsheet: baris baru ditambahkan, baris berubah diperbarui, dan baris yang sudah dihapus dari spreadsheet dihapus dari daftar pencarian. Status pemetaan admin tetap dipertahankan.</p>
        </section>

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Sinkronisasi otomatis Google Sheets</h2><p>Server membaca spreadsheet yang tersimpan secara berkala (setiap 5 menit) dan menyamakan daftar pencarian: baris baru ditambahkan, baris berubah diperbarui, baris yang dihapus dari spreadsheet ikut dihapus.</p></div></div>
          <div className="parcel-admin-alert" style={{ borderColor: lastSync?.last_sync_status === "error" ? undefined : "#65a30d" }}>
            {lastSync?.last_synced_at ? (
              <>
                <b>Sinkronisasi terakhir: {new Date(lastSync.last_synced_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })} ({lastSync.last_sync_source === "cron" ? "otomatis terjadwal" : "tombol admin"}) — {lastSync.last_sync_status === "success" ? "berhasil" : "gagal"}</b>
                {lastSync.last_sync_message && <p>{lastSync.last_sync_message}</p>}
              </>
            ) : (
              <b>Belum ada catatan sinkronisasi otomatis. Pastikan SQL setup sudah dijalankan, lalu tekan tombol di bawah untuk mencoba.</b>
            )}
          </div>
          <div className="parcel-import-actions">
            <button className="btn" type="button" onClick={runAutoSyncNow} disabled={autoSyncing || !sheetUrl.trim()}>{autoSyncing ? <LoaderCircle className="spin" size={16} /> : <RefreshCw size={16} />} {autoSyncing ? "Menyinkronkan…" : "Sinkronkan otomatis sekarang"}</button>
            <button className="btn secondary" type="button" onClick={loadLastSync}>Muat ulang status</button>
          </div>
          {autoSyncError && <div className="parcel-admin-alert">{autoSyncError}</div>}
          {autoSyncReport && <div className="parcel-admin-alert success">{autoSyncReport}</div>}
          <p className="parcel-admin-help">Tombol ini memakai link, kecamatan, dan kelurahan yang sudah disimpan di bagian &quot;Hubungkan Google Sheets&quot; di atas. Sinkronisasi dibatalkan otomatis jika sheet kosong, ada baris tanpa Nomor_Hak, atau lebih dari separuh data akan terhapus sekaligus.</p>
        </section>


        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Impor rekap KW dari Excel</h2><p>Unggah data jumlah KW 4, KW 5, dan KW 6 untuk setiap kelurahan.</p></div></div>
          <div className="parcel-import-actions">
            <label className="btn" htmlFor="parcel-excel-file"><Upload size={16} /> {importing ? "Memproses…" : "Pilih file Excel"}<input id="parcel-excel-file" type="file" accept=".xlsx,.xlsm" onChange={importExcel} disabled={importing} hidden /></label>
            <button type="button" className="btn secondary" onClick={downloadTemplate}><Download size={16} /> Unduh template Excel</button>
          </div>
          <p className="parcel-admin-help">Sistem dapat membaca beberapa susunan Excel: blok kecamatan berdampingan dalam satu sheet (seperti file rekap kamu), satu sheet per kecamatan, atau tabel dengan kolom Kecamatan, Kelurahan, KW 4, KW 5, dan KW 6. Nama kecamatan/kelurahan dikenali dengan pencocokan nama dan koreksi typo ringan. Jika data kelurahan yang sama muncul lebih dari sekali, kemunculan pertama dipakai dan duplikat dilaporkan. Data diperbarui berdasarkan pasangan kecamatan dan kelurahan.</p>
          {importReport && <div className="parcel-admin-alert success">{importReport}</div>}
        </section>

        <section className="parcel-admin-card">
          <div className="parcel-admin-card-title"><div><h2>Daftar bidang tanah</h2><p>{rows.length} data tersimpan di database.</p></div><span className="parcel-admin-total">{filteredRows.length} ditampilkan</span></div>
          <div className="parcel-admin-toolbar">
            <label className="parcel-admin-search"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama pemilik, kecamatan, kelurahan…" /></label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="belum">Belum dipetakan</option><option value="sudah">Sudah dipetakan</option><option value="semua">Semua status</option></select>
          </div>
          {loading ? <div className="parcel-admin-empty"><LoaderCircle className="spin" /> Memuat data…</div> : filteredRows.length === 0 ? <div className="parcel-admin-empty">Belum ada data yang sesuai.</div> : (
            <div className="parcel-admin-table-wrap"><table className="parcel-admin-table"><thead><tr><th>No.</th><th>Kecamatan / Kelurahan</th><th>Surat ukur</th><th>Tahun pembuatan</th><th>Luas (m²)</th><th>KW</th><th>Pemilik pertama</th><th>Pemilik akhir</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
              {filteredRows.map((row, index) => <tr key={row.id}><td>{index + 1}</td><td><b>{row.kelurahan}</b><small>{row.kecamatan}</small></td><td>{row.surat_ukur || "—"}</td><td>{row.measurement_year ?? "—"}</td><td>{row.land_area == null ? "—" : Number(row.land_area).toLocaleString("id-ID")}</td><td>{row.kw ?? "—"}</td><td>{row.first_owner || "—"}</td><td>{row.last_owner || row.owner_name || "—"}</td><td><span className={`parcel-status ${row.is_mapped ? "mapped" : "unmapped"}`}>{row.is_mapped ? "Sudah dipetakan" : "Belum dipetakan"}</span></td><td><div className="parcel-row-actions"><button title="Edit data" onClick={() => startEdit(row)}><Pencil size={15} /></button><button title={row.is_mapped ? "Tandai belum dipetakan" : "Tandai sudah dipetakan"} onClick={() => toggleMapped(row)}><Check size={15} /></button><button title="Hapus data" className="danger" onClick={() => deleteParcel(row)}><Trash2 size={15} /></button></div></td></tr>)}
            </tbody></table></div>
          )}
        </section>
        <p className="parcel-admin-privacy">Nama pemilik merupakan data pribadi. Pastikan publikasi nama pada halaman umum telah memperoleh dasar kewenangan dan persetujuan yang sesuai.</p>
      </div>
    </main>
  );
}
