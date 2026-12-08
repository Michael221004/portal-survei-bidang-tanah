import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { loadSheet } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Konfigurasi Supabase server belum lengkap." }, { status: 500 });
  }

  try {
    const db = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: config, error: configError } = await db
      .from("google_sheets_config")
      .select("spreadsheet_url,kecamatan,kelurahan")
      .eq("id", "main")
      .maybeSingle();
    if (configError) throw configError;
    if (!config?.spreadsheet_url || !config.kecamatan || !config.kelurahan) {
      return NextResponse.json({ error: "Simpan link Google Sheets, kecamatan, dan kelurahan di halaman admin terlebih dahulu." }, { status: 400 });
    }

    const sheet = await loadSheet(config.spreadsheet_url);
    if (!sheet.items.length) {
      return NextResponse.json({ error: "Sheet terbaca tetapi tidak memiliki baris bidang tanah. Data lama tidak diubah." }, { status: 422 });
    }

    const payload = sheet.items.map((item) => ({
      ...item,
      kecamatan: config.kecamatan,
      kelurahan: config.kelurahan,
      owner_name: item.last_owner || item.first_owner,
      // is_mapped sengaja tidak dikirim agar status pemetaan admin tetap terjaga.
    }));

    let processed = 0;
    for (let i = 0; i < payload.length; i += 500) {
      const { error } = await db.from("unmapped_land_parcels")
        .upsert(payload.slice(i, i + 500), { onConflict: "kecamatan,kelurahan,nomor_hak" });
      if (error) throw error;
      processed += Math.min(500, payload.length - i);
    }

    return NextResponse.json({
      success: true,
      processed,
      kecamatan: config.kecamatan,
      kelurahan: config.kelurahan,
      issues: sheet.issues.slice(0, 20),
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sinkronisasi Google Sheets gagal.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
