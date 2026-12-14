"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import ExcelJS from "exceljs";
import {
  AlertCircle,
  BarChart3,
  ChevronRight,
  ClipboardList,
  Download,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

import { supabase, isConfigured } from "@/lib/supabase";

type Submission = {
  id: string;
  created_at: string;
  application_date: string | null;
  respondent_name: string;
  phone: string | null;
  certificate_number: string | null;
  district: string | null;
  village: string | null;
  purpose: string | null;
  notes: string | null;
  geotag_link: string | null;
  certificate_file_url: string | null;
  geotag_file_url: string | null;
  application_file_url: string | null;
  certificate_download_url?: string | null;
  geotag_download_urls?: string[];
  application_download_url?: string | null;
};

const upcoming = [
  { label: "Verifikasi Data", icon: ShieldCheck },
  { label: "Peta Bidang Tanah", icon: MapPinned },
  { label: "Pengaturan", icon: Settings },
];

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rows, setRows] = useState<Submission[]>([]);
  const [stats, setStats] = useState({ visitors: 0, submissions: 0 });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const [
        { data: submissionData, error: submissionError },
        { data: statData, error: statError },
      ] = await Promise.all([
        supabase
          .from("survey_submissions")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.rpc("admin_survey_stats"),
      ]);

      if (submissionError) {
        setMessage(
          "Gagal memuat data. Pastikan akun sudah diberi role admin dan kebijakan database sudah benar."
        );
        return;
      }

      const submissions = (submissionData ?? []) as Submission[];
      const withDocumentLinks = await Promise.all(submissions.map(async (row) => {
        const signFile = async (path: string | null | undefined) => {
          if (!path) return null;
          if (/^https?:\/\//i.test(path)) return path;
          const { data, error } = await supabase.storage.from("survey-documents").createSignedUrl(path, 60 * 60);
          if (error) {
            console.warn("Gagal membuat tautan dokumen:", error.message);
            return null;
          }
          return data.signedUrl;
        };

        let geotagPaths: string[] = [];
        if (row.geotag_file_url) {
          try {
            const parsed = JSON.parse(row.geotag_file_url);
            geotagPaths = Array.isArray(parsed) ? parsed : [row.geotag_file_url];
          } catch {
            geotagPaths = [row.geotag_file_url];
          }
        }

        const [certificateDownloadUrl, applicationDownloadUrl, ...geotagDownloadUrls] = await Promise.all([
          signFile(row.certificate_file_url),
          signFile(row.application_file_url),
          ...geotagPaths.map((path) => signFile(path)),
        ]);
        return {
          ...row,
          certificate_download_url: certificateDownloadUrl,
          application_download_url: applicationDownloadUrl,
          geotag_download_urls: geotagDownloadUrls.filter((url): url is string => Boolean(url)),
        };
      }));
      setRows(withDocumentLinks);

      if (statError) {
        console.error("Gagal memuat statistik:", statError.message);
      }

      if (statData?.[0]) {
        setStats({
          visitors: Number(statData[0].visitor_count ?? 0),
          submissions: Number(statData[0].submission_count ?? 0),
        });
      }
    } catch (error) {
      console.error("Kesalahan saat memuat dashboard:", error);
      setMessage("Terjadi kesalahan saat memuat dashboard. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isConfigured) return;

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      load();
    } else {
      setRows([]);
    }
  }, [session, load]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) return rows;

    return rows.filter((row) =>
      [
        row.respondent_name,
        row.phone ?? "",
        row.certificate_number ?? "",
        row.district ?? "",
        row.village ?? "",
        row.purpose ?? "",
        row.notes ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [rows, query]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("Login gagal. Periksa email, kata sandi, dan akun administrator.");
      return;
    }

    setSession(data.session);
    setPassword("");
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setRows([]);
    setMenuOpen(false);
    setMessage("");
  }

  async function deleteSubmission(row: Submission) {
    const confirmed = window.confirm(
      `Hapus data survei atas nama "${row.respondent_name}"?\n\nData yang dihapus tidak dapat dipulihkan.`
    );
    if (!confirmed) return;

    setDeletingId(row.id);
    setMessage("");
    try {
      // Penghapusan dilakukan melalui RPC SECURITY DEFINER yang memverifikasi
      // role admin di tabel public.user_roles. Tidak perlu memberi DELETE
      // langsung ke role authenticated.
      const { data, error } = await supabase.rpc(
        "admin_delete_survey_submission",
        { p_submission_id: row.id }
      );

      if (error) throw error;
      if (data !== true) {
        throw new Error("Data tidak terhapus. Pastikan akun memiliki role admin.");
      }

      setRows((current) => current.filter((item) => item.id !== row.id));
      setStats((current) => ({ ...current, submissions: Math.max(0, current.submissions - 1) }));
      setMessage(`Data survei atas nama ${row.respondent_name} berhasil dihapus.`);
    } catch (error) {
      console.error("Gagal menghapus data survei:", error);
      setMessage(error instanceof Error ? error.message : "Gagal menghapus data survei. Silakan coba lagi.");
    } finally {
      setDeletingId(null);
    }
  }

  async function exportExcel() {
    if (filtered.length === 0) return;

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Data Survei");

    sheet.columns = [
      { header: "Tanggal permohonan", key: "application_date", width: 20 },
      { header: "Tanggal pengiriman", key: "created_at", width: 22 },
      { header: "Nama pemohon", key: "respondent_name", width: 25 },
      { header: "Nomor telepon/WA", key: "phone", width: 20 },
      { header: "Nomor sertipikat", key: "certificate_number", width: 22 },
      { header: "Kecamatan", key: "district", width: 20 },
      { header: "Kelurahan", key: "village", width: 22 },
      { header: "Untuk kepentingan", key: "purpose", width: 36 },
      { header: "Metode geotag", key: "geotag_method", width: 20 },
      { header: "Link geotag", key: "geotag_link", width: 48 },
      { header: "Dokumen sertipikat", key: "certificate_file_url", width: 36 },
      { header: "File geotag", key: "geotag_file_url", width: 42 },
      { header: "Dokumen permohonan", key: "application_file_url", width: 36 },
      { header: "Keterangan", key: "notes", width: 40 },
    ];
    filtered.forEach((row) => sheet.addRow({
      ...row,
      application_date: row.application_date || "-",
      created_at: new Date(row.created_at).toLocaleString("id-ID"),
      geotag_method: row.geotag_link ? "Link lokasi/peta" : row.geotag_file_url ? "Upload geotag" : "Tidak diisi",
      geotag_file_url: row.geotag_file_url || "-",
      certificate_file_url: row.certificate_file_url || "-",
      application_file_url: row.application_file_url || "-",
    }));

    sheet.getRow(1).font = {
      bold: true,
      color: { argb: "FFFFFFFF" },
    };

    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF15304B" },
    };

    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = { from: "A1", to: "N1" };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "SIMPATI-data-survei-bidang-tanah.xlsx";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  }

  if (!isConfigured) {
    return (
      <main className="admin-login-page">
        <div className="loginbox">
          <div className="login-brand">
            <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" /></span>
            <strong>SIMPATI</strong>
          </div>

          <h1>Konfigurasi database diperlukan</h1>
          <p className="muted">
            Tambahkan Project URL dan Publishable Key Supabase pada Environment
            Variables sebelum menggunakan dashboard admin.
          </p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="admin-login-page">
        <div className="loginbox">
          <Link href="/" className="login-brand">
            <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" /></span>
            <strong>SIMPATI</strong>
          </Link>

          <h1>Masuk administrator</h1>
          <p className="muted">
            Gunakan akun administrator untuk mengelola data survei bidang tanah.
          </p>

          <form onSubmit={login}>
            <div className="field">
              <label htmlFor="admin-email">Email administrator</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@email.com"
              />
            </div>

            <div className="field">
              <label htmlFor="admin-password">Kata sandi</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi"
              />
            </div>

            {message && <div className="alert alert-error">{message}</div>}

            <button className="btn login-submit" type="submit">
              Masuk ke Dashboard
              <ChevronRight size={17} />
            </button>
          </form>

          <Link href="/" className="back-home">
            <ChevronRight size={14} className="back-arrow" />
            Kembali ke halaman publik
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="admin-shell">
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Tutup menu navigasi"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand-row">
          <Link href="/" className="sidebar-brand">
            <span className="brand-logo-wrap"><img src="/logo-simpati-bpn.png" alt="Logo ATR/BPN" className="brand-logo" /></span>
            <span>
              <strong>SIMPATI</strong>
              <small>Administrator</small>
            </span>
          </Link>

          <button
            className="sidebar-close"
            aria-label="Tutup menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-caption">Menu utama</div>

        <nav className="sidebar-nav" aria-label="Navigasi administrator">
          <a
            href="#dashboard"
            className="side-link active"
            onClick={() => setMenuOpen(false)}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </a>

          <Link
            href="/admin/bidang-belum-dipetakan"
            className="side-link"
            onClick={() => setMenuOpen(false)}
          >
            <MapPinned size={18} />
            <span>Kelola Bidang Tanah</span>
          </Link>

          <a
            href="#data"
            className="side-link"
            onClick={() => setMenuOpen(false)}
          >
            <ClipboardList size={18} />
            <span>Data Survei</span>
            <span className="side-count">{rows.length}</span>
          </a>

          <a
            href="#statistik-admin"
            className="side-link"
            onClick={() => setMenuOpen(false)}
          >
            <BarChart3 size={18} />
            <span>Statistik</span>
          </a>

          {upcoming.map(({ label, icon: Icon }) => (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="side-link side-link-disabled"
              key={label}
              title="Fitur dalam tahap pengembangan"
            >
              <Icon size={18} />
              <span>{label}</span>
              <span className="soon-label">Segera</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <span className="avatar-circle">
              {String(session.user.email || "A").slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>Administrator</strong>
              <small>{session.user.email}</small>
            </span>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={17} />
            Keluar
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-top">
          <div className="admin-heading-group">
            <button
              className="admin-menu-toggle"
              aria-label="Buka menu navigasi"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="admin-eyebrow">Panel administrator</p>
              <h1>Dashboard</h1>
              <p className="muted admin-subtitle">
                Ringkasan data survei dan aktivitas portal SIMPATI.
              </p>
            </div>
          </div>

          <button
            className="btn secondary small refresh-button"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            Perbarui data
          </button>
        </header>

        <section className="admin-grid" id="dashboard">
          <div className="admin-stat">
            <span>Total pengunjung</span>
            <strong>{stats.visitors.toLocaleString("id-ID")}</strong>
            <small>Aktivitas kunjungan yang tercatat</small>
          </div>

          <div className="admin-stat">
            <span>Formulir masuk</span>
            <strong>{rows.length.toLocaleString("id-ID")}</strong>
            <small>Total data survei diterima</small>
          </div>

          <div className="admin-stat">
            <span>Hasil pencarian</span>
            <strong>{filtered.length.toLocaleString("id-ID")}</strong>
            <small>Data sesuai kata kunci</small>
          </div>

          <div className="admin-stat">
            <span>Status sistem</span>
            <strong className="status-active">Aktif</strong>
            <small>Koneksi dashboard tersedia</small>
          </div>
        </section>

        <section className="panel admin-data-panel" id="data">
          <div className="panel-heading-row">
            <div>
              <h2>Data survei masuk</h2>
              <p>Data terbaru ditampilkan lebih dahulu.</p>
            </div>

            <button
              className="btn small"
              onClick={exportExcel}
              disabled={!filtered.length}
            >
              <Download size={15} />
              Export Excel
              <span className="export-count">({filtered.length})</span>
            </button>
          </div>

          <div className="table-toolbar">
            <label className="search-field">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama, alamat, atau lokasi bidang..."
              />
            </label>
            <span className="result-count">{filtered.length} data</span>
          </div>

          {message && (
            <div className="alert alert-error">
              <AlertCircle size={16} />
              {message}
            </div>
          )}

          {loading ? (
            <div className="empty">
              <RefreshCw size={19} className="spin" />
              Memuat data survei...
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty">
              <ClipboardList size={26} />
              <strong>Belum ada data survei</strong>
              <span>Data yang dikirim masyarakat akan muncul di bagian ini.</span>
            </div>
          ) : (
            <div className="tablewrap admin-survey-table-scroll">
              <table className="survey-submissions-table">
                <thead>
                  <tr>
                    <th>Tanggal permohonan</th>
                    <th>Nama pemohon</th>
                    <th>Nomor sertipikat</th>
                    <th>Kecamatan</th>
                    <th>Kelurahan</th>
                    <th>Untuk kepentingan</th>
                    <th>Dokumen sertipikat</th>
                    <th>Dokumen geotag</th>
                    <th>Dokumen permohonan</th>
                    <th>Keterangan</th>
                    <th className="survey-action-heading">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {row.application_date
                          ? new Date(`${row.application_date}T00:00:00`).toLocaleDateString("id-ID")
                          : new Date(row.created_at).toLocaleDateString("id-ID")}
                        <small className="table-subtext">Dikirim: {new Date(row.created_at).toLocaleDateString("id-ID")}</small>
                      </td>
                      <td><strong>{row.respondent_name}</strong><small className="table-subtext">{row.phone || "-"}</small></td>
                      <td>{row.certificate_number || "-"}</td>
                      <td>{row.district || "-"}</td>
                      <td>{row.village || "-"}</td>
                      <td>{row.purpose || "-"}</td>
                      <td>{row.certificate_download_url ? <a href={row.certificate_download_url} target="_blank" rel="noreferrer noopener">Lihat file</a> : "-"}</td>
                      <td>
                        {row.geotag_link ? (
                          <a href={row.geotag_link} target="_blank" rel="noreferrer noopener">Buka peta</a>
                        ) : row.geotag_download_urls?.length ? (
                          <div className="document-links">{row.geotag_download_urls.map((url, index) => <a key={`${row.id}-geotag-${index}`} href={url} target="_blank" rel="noreferrer noopener">File {index + 1}</a>)}</div>
                        ) : "-"}
                      </td>
                      <td>{row.application_download_url ? <a href={row.application_download_url} target="_blank" rel="noreferrer noopener">Lihat file</a> : "-"}</td>
                      <td>{row.notes || "-"}</td>
                      <td className="survey-action-cell">
                        <button
                          type="button"
                          className="survey-delete-button"
                          onClick={() => deleteSubmission(row)}
                          disabled={deletingId === row.id}
                          aria-label={`Hapus data ${row.respondent_name}`}
                          title="Hapus data ini"
                        >
                          <Trash2 size={15} />
                          {deletingId === row.id ? "Menghapus..." : "Hapus"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-bottom-grid" id="statistik-admin">
          <div className="mini-panel">
            <div>
              <h3>Statistik portal</h3>
              <p>
                {stats.visitors.toLocaleString("id-ID")} kunjungan dan{" "}
                {rows.length.toLocaleString("id-ID")} formulir tercatat.
              </p>
            </div>
          </div>

          <div className="mini-panel">
            <div>
              <h3>Ekspor data</h3>
              <p>
                Unduh hasil pencarian dalam format Excel (.xlsx) melalui tombol
                Export Excel.
              </p>
            </div>
          </div>
        </section>

        <p className="admin-footnote">
          Data pribadi responden bersifat terbatas. Pastikan file hasil ekspor
          hanya dibagikan kepada pihak berwenang.
        </p>
      </main>
    </div>
  );
}
