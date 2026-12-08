import { NextRequest, NextResponse } from "next/server";
import { loadSheet } from "@/lib/googleSheets";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (typeof url !== "string" || !url.trim()) {
      return NextResponse.json({ error: "Link Google Sheets wajib diisi." }, { status: 400 });
    }
    const sheet = await loadSheet(url);
    const kwCounts: Record<string, number> = {};
    sheet.items.forEach((i) => { const k = i.kw ? `KW ${i.kw}` : "Tanpa KW"; kwCounts[k] = (kwCounts[k] ?? 0) + 1; });
    const withYear = sheet.items.filter((i) => i.measurement_year !== null);
    return NextResponse.json({
      success: true,
      message: "Koneksi ke Google Sheets berhasil. Data dapat dibaca oleh SIMPATI.",
      headers: sheet.headers,
      missingColumns: sheet.missingColumns,
      totalRows: sheet.items.length,
      withYear: withYear.length,
      kwCounts,
      sample: (withYear.length ? withYear : sheet.items).slice(0, 3),
      issues: sheet.issues.slice(0, 5),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tidak dapat menghubungi Google Sheets.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
