// Pembaca Google Sheets untuk SIMPATI (dipakai oleh route API di server).
// Mengubah link Google Sheets biasa menjadi URL ekspor CSV, membaca CSV,
// lalu merapikan kolom: pemilik pertama/akhir, luas, KW, dan tahun (dari Surat_Ukur).

export type SheetParcel = {
  nomor_hak: string;
  surat_ukur: string | null;
  land_area: number | null;
  measurement_year: number | null;
  kw: number | null;
  first_owner: string | null;
  last_owner: string | null;
};

export type SheetLoadResult = {
  headers: string[];
  items: SheetParcel[];
  missingColumns: string[];
  issues: string[];
};

const normKey = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

const ALIASES: Record<keyof SheetParcel, string[]> = {
  nomor_hak: ["nomorhak", "nohak", "nomorhakmilik"],
  surat_ukur: ["suratukur", "nomorsuratukur", "nosuratukur", "nomorsu", "nosu"],
  land_area: ["luas", "luastanah", "luasbidang"],
  kw: ["kw", "jeniskw"],
  first_owner: ["pemilikpertama", "pemilikawal", "namapemilikpertama"],
  last_owner: ["pemilikakhir", "pemilikterakhir", "namapemilikakhir"],
  measurement_year: [],
};

const FIELD_LABEL: Record<string, string> = {
  nomor_hak: "Nomor_Hak", surat_ukur: "Surat_Ukur", land_area: "Luas",
  kw: "KW", first_owner: "Pemilik_Pertama", last_owner: "Pemilik_Akhir",
};

/** Ubah link Google Sheets (edit / publish to web / export) menjadi URL CSV. */
export function toCsvUrl(input: string): string {
  const url = new URL(input.trim());
  if (url.protocol !== "https:") throw new Error("Gunakan link https Google Sheets yang valid.");
  if (url.hostname.endsWith(".googleusercontent.com")) return url.toString();
  if (url.hostname !== "docs.google.com") throw new Error("Gunakan link Google Sheets (docs.google.com) yang valid.");

  const gid = url.searchParams.get("gid") ?? new URLSearchParams(url.hash.replace(/^#/, "")).get("gid");

  // Hasil "Publish to web": /spreadsheets/d/e/<id>/pub...
  const published = url.pathname.match(/^\/spreadsheets\/d\/e\/([^/]+)\/pub/);
  if (published) {
    const out = new URL(`https://docs.google.com/spreadsheets/d/e/${published[1]}/pub`);
    out.searchParams.set("output", "csv");
    if (gid) { out.searchParams.set("gid", gid); out.searchParams.set("single", "true"); }
    return out.toString();
  }

  const normal = url.pathname.match(/^\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!normal) throw new Error("Link bukan link Google Sheets yang dikenali.");
  const out = new URL(`https://docs.google.com/spreadsheets/d/${normal[1]}/export`);
  out.searchParams.set("format", "csv");
  if (gid) out.searchParams.set("gid", gid);
  return out.toString();
}

/** Pembaca CSV penuh: mendukung tanda kutip dan sel yang berisi baris baru. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = ""; rows.push(row); row = [];
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const cleanText = (v: string) => v.replace(/\s+/g, " ").trim();

/** Nama pemilik: gabungkan beberapa nama (dipisah ; atau baris baru) dan buang pemisah sisa. */
const cleanName = (v: string) =>
  v.split(/[;\r\n]+/).map(cleanText).filter(Boolean).join("; ") || null;

function parseNumber(v: string): number | null {
  const text = v.trim().replace(/\s/g, "");
  if (!text) return null;
  const normalized = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(text)
    ? text.replace(/\./g, "").replace(",", ".")
    : text.replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/** Tahun diambil dari akhir tulisan surat ukur, contoh GS.02062/1981 → 1981. */
export function yearFromSuratUkur(surat: string): number | null {
  const m = surat.match(/\/\s*(\d{4})\s*$/) ?? surat.match(/(\d{4})\s*$/);
  if (!m) return null;
  const year = Number(m[1]);
  return year >= 1800 && year <= 2100 ? year : null;
}

export function normalizeSheet(rows: string[][]): SheetLoadResult {
  const issues: string[] = [];
  let headerRow = -1;
  let columns: Partial<Record<keyof SheetParcel, number>> = {};
  for (let r = 0; r < Math.min(rows.length, 15); r++) {
    const found: Partial<Record<keyof SheetParcel, number>> = {};
    rows[r].forEach((cell, col) => {
      const key = normKey(cell);
      (Object.keys(ALIASES) as Array<keyof SheetParcel>).forEach((field) => {
        if (found[field] === undefined && ALIASES[field].includes(key)) found[field] = col;
      });
    });
    if (Object.keys(found).length >= 3) { headerRow = r; columns = found; break; }
  }
  if (headerRow < 0) {
    return { headers: rows[0]?.map(cleanText) ?? [], items: [], missingColumns: Object.values(FIELD_LABEL), issues };
  }

  const headers = rows[headerRow].map(cleanText);
  const missingColumns = Object.keys(FIELD_LABEL).filter((f) => columns[f as keyof SheetParcel] === undefined).map((f) => FIELD_LABEL[f]);
  const items: SheetParcel[] = [];
  const seen = new Set<string>();
  let badYear = 0;

  for (let r = headerRow + 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (f: keyof SheetParcel) => (columns[f] === undefined ? "" : row[columns[f] as number] ?? "");
    const nomor = cleanText(get("nomor_hak"));
    const surat = cleanText(get("surat_ukur"));
    const first = cleanName(get("first_owner"));
    const last = cleanName(get("last_owner"));
    if (!nomor && !surat && !first && !last) continue; // baris kosong
    if (!nomor) { issues.push(`Baris ${r + 1}: tidak ada Nomor_Hak, dilewati.`); continue; }
    const key = nomor.toLowerCase();
    if (seen.has(key)) { issues.push(`Baris ${r + 1}: Nomor_Hak ganda (${nomor}), dilewati.`); continue; }
    seen.add(key);

    const area = parseNumber(get("land_area"));
    const kwMatch = get("kw").toUpperCase().match(/(\d)/);
    const year = surat ? yearFromSuratUkur(surat) : null;
    if (surat && year === null) badYear++;

    items.push({
      nomor_hak: nomor,
      surat_ukur: surat || null,
      land_area: area !== null && area >= 0 ? area : null,
      measurement_year: year,
      kw: kwMatch ? Number(kwMatch[1]) : null,
      first_owner: first,
      last_owner: last,
    });
  }
  if (badYear) issues.push(`${badYear} Surat_Ukur tidak berakhir dengan tahun 4 digit, tahunnya dikosongkan.`);
  return { headers, items, missingColumns, issues };
}

function explainFailure(status: number, html: boolean, body: string): string {
  const hint = " Jika file di Drive masih berformat .xlsm/.xlsx, buka lalu pilih File → Simpan sebagai Google Sheets, dan pakai link file hasil konversi itu.";
  if (/not supported for this document|tidak didukung/i.test(body)) {
    return "Google tidak dapat mengekspor file ini sebagai CSV karena masih berformat Excel (.xlsm)." + hint;
  }
  if (status === 401 || status === 403 || status === 404 || /ServiceLogin|accounts\.google\.com/i.test(body)) {
    return `Google menolak akses (HTTP ${status || "login"}). Buka Bagikan → Akses umum → "Siapa saja yang memiliki link" sebagai Pelihat (Viewer).` + hint;
  }
  if (html) return "Google mengembalikan halaman web, bukan CSV. Pastikan link menuju tab yang benar dan dibagikan ke \"Siapa saja yang memiliki link\"." + hint;
  return `Google Sheets mengembalikan HTTP ${status}.` + hint;
}

export async function loadSheet(input: string): Promise<SheetLoadResult> {
  const csvUrl = toCsvUrl(input);
  const response = await fetch(csvUrl, { cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(30000), headers: { Accept: "text/csv,*/*" } });
  const body = await response.text();
  const html = /^\s*<(!doctype|html)/i.test(body);
  if (!response.ok || html || !body.trim()) throw new Error(explainFailure(response.status, html, body));
  const result = normalizeSheet(parseCsv(body));
  if (result.missingColumns.includes("Nomor_Hak")) {
    throw new Error(`Kolom Nomor_Hak tidak ditemukan. Header terbaca: ${result.headers.filter(Boolean).join(", ") || "(kosong)"}. Pastikan link menuju tab data yang benar.`);
  }
  return result;
}
