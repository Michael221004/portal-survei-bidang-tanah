import { NextRequest, NextResponse } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { loadSheet } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

class SyncError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

type Source = "cron" | "admin";

function serverClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    throw new SyncError("Konfigurasi Supabase server belum lengkap.", 500);
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Mencatat hasil sinkronisasi terakhir agar terlihat di halaman admin.
async function recordStatus(db: SupabaseClient, source: Source, status: "success" | "error", message: string) {
  await db
    .from("google_sheets_config")
    .update({
      last_synced_at: new Date().toISOString(),
      last_sync_source: source,
      last_sync_status: status,
      last_sync_message: message.slice(0, 500),
    })
    .eq("id", "main");
}

// Sinkronisasi penuh: tambah, ubah, dan hapus baris yang sudah tidak ada di sheet.
async function runSync(db: SupabaseClient) {
  const { data: config, error: configError } = await db
    .from("google_sheets_config")
    .select("spreadsheet_url,kecamatan,kelurahan")
    .eq("id", "main")
    .maybeSingle();
  if (configError) throw new SyncError(configError.message);
  if (!config?.spreadsheet_url || !config.kecamatan || !config.kelurahan) {
    throw new SyncError("Simpan link Google Sheets, kecamatan, dan kelurahan di halaman admin terlebih dahulu.", 400);
  }

  const sheet = await loadSheet(config.spreadsheet_url);
  if (!sheet.items.length) {
    throw new SyncError("Sheet terbaca tetapi tidak memiliki baris bidang tanah. Data lama tidak diubah.", 422);
  }
  if (sheet.issues.some((issue) => /tidak ada Nomor_Hak/i.test(issue))) {
    throw new SyncError("Ada baris spreadsheet tanpa Nomor_Hak. Sinkronisasi dibatalkan agar data tidak terhapus keliru.", 422);
  }

  const payload = sheet.items.map((item) => ({
    ...item,
    owner_name: item.last_owner || item.first_owner,
    // is_mapped sengaja tidak dikirim agar status pemetaan admin tetap terjaga.
  }));

  const { data, error } = await db.rpc("sync_google_sheet_parcels_auto", {
    p_kecamatan: config.kecamatan,
    p_kelurahan: config.kelurahan,
    p_items: payload,
  });
  if (error) {
    const hint = /does not exist|Could not find the function/i.test(error.message)
      ? " Jalankan supabase/google_sheets_auto_full_sync.sql di Supabase SQL Editor terlebih dahulu."
      : "";
    throw new SyncError(`${error.message}.${hint}`, 500);
  }

  return {
    kecamatan: config.kecamatan as string,
    kelurahan: config.kelurahan as string,
    upserted: Number(data?.upserted ?? payload.length),
    deleted: Number(data?.deleted ?? 0),
    issues: sheet.issues.slice(0, 20),
  };
}

async function handle(db: SupabaseClient, source: Source) {
  try {
    const result = await runSync(db);
    await recordStatus(
      db,
      source,
      "success",
      `${result.kelurahan}, Kec. ${result.kecamatan}: ${result.upserted} baris ditambahkan/diperbarui, ${result.deleted} dihapus.`
    );
    return NextResponse.json({ success: true, ...result, syncedAt: new Date().toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sinkronisasi Google Sheets gagal.";
    const status = error instanceof SyncError ? error.status : 500;
    await recordStatus(db, source, "error", message);
    return NextResponse.json({ error: message }, { status });
  }
}

// Dipanggil terjadwal (Supabase Cron, tiap 5 menit) dengan Authorization: Bearer <CRON_SECRET>.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let db: SupabaseClient;
  try {
    db = serverClient();
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
  return handle(db, "cron");
}

// Dipanggil tombol admin: Authorization: Bearer <access token login admin>.
export async function POST(request: NextRequest) {
  let db: SupabaseClient;
  try {
    db = serverClient();
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }

  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: userData, error: userError } = await db.auth.getUser(token);
  if (userError || !userData.user) return NextResponse.json({ error: "Sesi login tidak valid." }, { status: 401 });

  const { data: roleData } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (roleData?.role !== "admin") {
    return NextResponse.json({ error: "Hanya administrator yang dapat menyinkronkan data." }, { status: 403 });
  }

  return handle(db, "admin");
}
