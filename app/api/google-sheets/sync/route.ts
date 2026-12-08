import { NextRequest, NextResponse } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { loadSheet } from "@/lib/googleSheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Via = "cron" | "admin";

type SourceRow = {
  id: string;
  spreadsheet_url: string;
  kecamatan: string;
  kelurahan: string;
};

type SourceResult = {
  id: string;
  kecamatan: string;
  kelurahan: string;
  ok: boolean;
  upserted?: number;
  deleted?: number;
  message: string;
  issues?: string[];
};

const CONCURRENCY = 3;
const TIME_BUDGET_MS = 45_000;

function serverClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Satu sumber = satu spreadsheet = satu kelurahan. Kegagalan satu sumber tidak menghentikan sumber lain,
// dan kegagalan membaca sheet TIDAK menghapus data (hanya dicatat sebagai gagal).
async function syncOne(db: SupabaseClient, source: SourceRow, via: Via): Promise<SourceResult> {
  const base = { id: source.id, kecamatan: source.kecamatan, kelurahan: source.kelurahan };
  let result: SourceResult;
  try {
    const sheet = await loadSheet(source.spreadsheet_url);
    if (!sheet.items.length) {
      throw new Error("Sheet terbaca tetapi tidak memiliki baris bidang tanah. Data lama tidak diubah.");
    }
    if (sheet.issues.some((issue) => /tidak ada Nomor_Hak/i.test(issue))) {
      throw new Error("Ada baris spreadsheet tanpa Nomor_Hak. Sinkronisasi dibatalkan agar data tidak terhapus keliru.");
    }

    const payload = sheet.items.map((item) => ({
      ...item,
      owner_name: item.last_owner || item.first_owner,
      // is_mapped sengaja tidak dikirim agar status pemetaan admin tetap terjaga.
    }));

    const { data, error } = await db.rpc("sync_google_sheet_parcels_auto", {
      p_kecamatan: source.kecamatan,
      p_kelurahan: source.kelurahan,
      p_items: payload,
    });
    if (error) {
      const hint = /does not exist|Could not find the function/i.test(error.message)
        ? " Jalankan supabase/google_sheets_auto_full_sync.sql di Supabase SQL Editor terlebih dahulu."
        : "";
      throw new Error(`${error.message}.${hint}`);
    }

    const upserted = Number(data?.upserted ?? payload.length);
    const deleted = Number(data?.deleted ?? 0);
    result = {
      ...base,
      ok: true,
      upserted,
      deleted,
      message: `${upserted} baris ditambahkan/diperbarui, ${deleted} dihapus.`,
      issues: sheet.issues.slice(0, 20),
    };
  } catch (error) {
    result = { ...base, ok: false, message: error instanceof Error ? error.message : "Sinkronisasi gagal." };
  }

  await db
    .from("google_sheets_sources")
    .update({
      last_synced_at: new Date().toISOString(),
      last_sync_source: via,
      last_sync_status: result.ok ? "success" : "error",
      last_sync_message: result.message.slice(0, 500),
    })
    .eq("id", source.id);

  return result;
}

// Sumber diproses beberapa sekaligus dengan batas waktu. Yang belum tersentuh karena waktu habis
// akan didahulukan pada putaran berikutnya (diurutkan dari sinkronisasi terlama).
async function syncMany(db: SupabaseClient, sources: SourceRow[], via: Via) {
  const deadline = Date.now() + TIME_BUDGET_MS;
  const results: SourceResult[] = [];
  let cursor = 0;
  const worker = async () => {
    while (cursor < sources.length && Date.now() < deadline) {
      const source = sources[cursor++];
      results.push(await syncOne(db, source, via));
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, sources.length) }, worker));
  return { results, skipped: sources.length - cursor };
}

async function fetchSources(db: SupabaseClient, onlyId?: string) {
  let query = db
    .from("google_sheets_sources")
    .select("id,spreadsheet_url,kecamatan,kelurahan")
    .order("last_synced_at", { ascending: true, nullsFirst: true });
  if (onlyId) query = query.eq("id", onlyId);
  const { data, error } = await query;
  if (error) {
    const hint = /does not exist|schema cache/i.test(error.message)
      ? " Jalankan supabase/google_sheets_multi_sources.sql di Supabase SQL Editor terlebih dahulu."
      : "";
    return { sources: [] as SourceRow[], error: `${error.message}.${hint}` };
  }
  return { sources: (data ?? []) as SourceRow[], error: null };
}

function summarize(results: SourceResult[], skipped: number) {
  return {
    total: results.length + skipped,
    succeeded: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    skipped,
    results,
    syncedAt: new Date().toISOString(),
  };
}

// Dipanggil terjadwal (Supabase Cron, tiap 5 menit) dengan Authorization: Bearer <CRON_SECRET>.
// Menyinkronkan semua sumber.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = serverClient();
  if (!db) return NextResponse.json({ error: "Konfigurasi Supabase server belum lengkap." }, { status: 500 });

  const { sources, error } = await fetchSources(db);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!sources.length) {
    return NextResponse.json({ success: true, total: 0, message: "Belum ada sumber Google Sheets." });
  }
  const { results, skipped } = await syncMany(db, sources, "cron");
  return NextResponse.json({ success: true, ...summarize(results, skipped) });
}

// Dipanggil tombol admin: Authorization: Bearer <access token login admin>.
// Body JSON opsional { sourceId } untuk satu sumber; tanpa sourceId = semua sumber.
export async function POST(request: NextRequest) {
  const db = serverClient();
  if (!db) return NextResponse.json({ error: "Konfigurasi Supabase server belum lengkap." }, { status: 500 });

  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: userData, error: userError } = await db.auth.getUser(token);
  if (userError || !userData.user) return NextResponse.json({ error: "Sesi login tidak valid." }, { status: 401 });


const { data: roleData, error: roleError } = await db
  .from("user_roles")
  .select("role")
  .eq("user_id", userData.user.id)
  .maybeSingle();

if (roleError) {
  console.error("[SYNC] Gagal membaca user_roles:", {
    message: roleError.message,
    userId: userData.user.id,
  });

  return NextResponse.json(
    { error: "Gagal memeriksa hak akses administrator." },
    { status: 500 }
  );
}

console.log("[SYNC] Pemeriksaan administrator:", {
  userId: userData.user.id,
  role: roleData?.role ?? null,
});

if (roleData?.role !== "admin") {
  return NextResponse.json(
    { error: "Akun ini tidak memiliki hak administrator." },
    { status: 403 }
  );
}


  const body = await request.json().catch(() => ({}));
  const sourceId = typeof body?.sourceId === "string" ? body.sourceId : undefined;

  const { sources, error } = await fetchSources(db, sourceId);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!sources.length) {
    return NextResponse.json(
      { error: sourceId ? "Sumber tidak ditemukan." : "Belum ada sumber Google Sheets. Tambahkan di halaman admin." },
      { status: sourceId ? 404 : 400 }
    );
  }

  if (sourceId) {
    const result = await syncOne(db, sources[0], "admin");
    if (!result.ok) return NextResponse.json({ error: result.message }, { status: 422 });
    return NextResponse.json({ success: true, ...result });
  }

  const { results, skipped } = await syncMany(db, sources, "admin");
  return NextResponse.json({ success: true, ...summarize(results, skipped) });
}
