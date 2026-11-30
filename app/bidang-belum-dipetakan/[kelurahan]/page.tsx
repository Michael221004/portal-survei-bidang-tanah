"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPinned, Search } from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";
import { supabase, isConfigured } from "@/lib/supabase";
import { getKelurahanBySlug } from "@/lib/kelurahan";

type Parcel = { id: string; land_area: number | string | null; measurement_year: number | null; owner_name: string | null };

export default function UnmappedLandPage() {
  const { kelurahan: slug } = useParams<{ kelurahan: string }>();
  const wilayah = getKelurahanBySlug(slug);
  const [rows, setRows] = useState<Parcel[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      if (!wilayah) { setLoading(false); return; }
      if (!isConfigured) { setError("Koneksi database belum dikonfigurasi."); setLoading(false); return; }
      setLoading(true); setError("");
      const { data, error: queryError } = await supabase.from("unmapped_land_parcels")
        .select("id, land_area, measurement_year, owner_name")
        .eq("kelurahan", wilayah.nama).eq("is_mapped", false).order("created_at", { ascending: false });
      if (!active) return;
      if (queryError) { setError("Data belum dapat dimuat. Periksa tabel dan kebijakan akses database."); setRows([]); }
      else setRows((data ?? []) as Parcel[]);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, [wilayah?.nama]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.owner_name ?? ""} ${r.measurement_year ?? ""} ${r.land_area ?? ""}`.toLowerCase().includes(q)) : rows;
  }, [rows, search]);

  return <><PublicNavbar /><main className="unmapped-page"><div className="unmapped-container">
    <Link href="/" className="unmapped-back"><ArrowLeft size={16} /> Kembali ke Beranda</Link>
    {!wilayah ? <><h1>Kelurahan tidak ditemukan</h1><p>Pilih kelurahan melalui menu navigasi SIMPATI.</p></> : <>
      <div className="unmapped-title-row"><span className="unmapped-icon"><MapPinned size={25} /></span><div><span className="unmapped-kicker">INFORMASI BIDANG TANAH</span><h1>{wilayah.nama}</h1><p>Kecamatan {wilayah.kecamatan}, Kota Bitung</p></div></div>
      <section className="unmapped-card"><div className="unmapped-card-head"><div><h2>Daftar Bidang Tanah Belum Dipetakan</h2><p>Data bidang tanah yang belum memiliki status pemetaan selesai.</p></div><div className="unmapped-count"><strong>{loading ? "—" : filtered.length}</strong><span>Data ditampilkan</span></div></div>
        <label className="unmapped-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, tahun surat ukur, atau luas..." /></label>
        {error && <div className="unmapped-alert">{error}</div>}
        {loading ? <div className="unmapped-empty">Memuat data...</div> : error ? null : filtered.length === 0 ? <div className="unmapped-empty">Belum ada data bidang tanah untuk kelurahan ini.</div> :
          <div className="unmapped-table-wrap"><table className="unmapped-table"><thead><tr><th>No.</th><th>Luas Tanah</th><th>Tahun Surat Ukur</th><th>Nama Pemilik</th></tr></thead><tbody>
            {filtered.map((row, i) => <tr key={row.id}><td>{i + 1}</td><td>{row.land_area == null ? "—" : `${Number(row.land_area).toLocaleString("id-ID")} m²`}</td><td>{row.measurement_year ?? "—"}</td><td>{row.owner_name || "—"}</td></tr>)}
          </tbody></table></div>}
        <p className="unmapped-note">Informasi ditampilkan sesuai data yang dimasukkan dan diverifikasi administrator SIMPATI.</p>
      </section>
    </>}
  </div></main></>;
}
