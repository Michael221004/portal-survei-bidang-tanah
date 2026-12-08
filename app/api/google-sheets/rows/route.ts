import { NextRequest, NextResponse } from "next/server";
import { loadSheet } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Membaca seluruh baris sheet dan hanya mengembalikan kolom yang boleh dipublikasikan.
export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (typeof url !== "string" || !url.trim()) {
      return NextResponse.json({ error: "Link Google Sheets wajib diisi." }, { status: 400 });
    }
    const sheet = await loadSheet(url);
    return NextResponse.json({ items: sheet.items, issues: sheet.issues.slice(0, 20) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tidak dapat menghubungi Google Sheets.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
