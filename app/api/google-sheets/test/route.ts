import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' && quoted && line[i + 1] === '"') { value += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { values.push(value.trim()); value = ""; }
    else value += char;
  }
  values.push(value.trim());
  return values;
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (typeof url !== "string" || !url.trim()) {
      return NextResponse.json({ error: "URL CSV wajib diisi." }, { status: 400 });
    }
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !/(^|\.)google\.com$|(^|\.)googleusercontent\.com$/.test(parsed.hostname)) {
      return NextResponse.json({ error: "Gunakan URL publik CSV Google Sheets yang valid." }, { status: 400 });
    }
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) return NextResponse.json({ error: `Google Sheets mengembalikan HTTP ${response.status}. Pastikan tab sudah dipublikasikan sebagai CSV.` }, { status: 400 });
    const csv = await response.text();
    if (!csv || csv.trim().startsWith("<!DOCTYPE") || csv.trim().startsWith("<html")) {
      return NextResponse.json({ error: "URL tidak menghasilkan CSV. Pastikan pilih tab yang benar dan format CSV saat Publish to web." }, { status: 400 });
    }
    const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim()).slice(0, 4);
    const headers = lines.length ? parseCsvLine(lines[0]) : [];
    const required = ["Pemilik_Pertama", "Pemilik_Akhir", "Luas", "KW", "Surat_Ukur"];
    const normalized = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
    const recognized = required.filter((h) => normalized.includes(h.toLowerCase().replace(/[^a-z0-9]/g, "")));
    return NextResponse.json({
      success: true,
      message: "Koneksi ke Google Sheets berhasil. CSV dapat dibaca oleh SIMPATI.",
      rowCountPreview: Math.max(0, csv.split(/\r?\n/).filter((line) => line.trim()).length - 1),
      headers,
      recognizedColumns: recognized,
      preview: lines.slice(1).map(parseCsvLine),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tidak dapat menghubungi Google Sheets.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
