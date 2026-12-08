-- Jadwalkan sinkronisasi setiap 5 menit menggunakan Supabase Cron + pg_net.
-- Sebelum menjalankan: aktifkan pg_cron, pg_net, dan Vault di Supabase.
-- Buat dua Vault secrets:
--   simpati_sync_url       = https://DOMAIN-VERCEL-ANDA/api/google-sheets/sync
--   simpati_cron_secret    = nilai CRON_SECRET yang sama dengan Vercel

select cron.unschedule(jobid)
from cron.job
where jobname = 'simpati-google-sheets-sync-every-5-minutes';

select cron.schedule(
  'simpati-google-sheets-sync-every-5-minutes',
  '*/5 * * * *',
  $$
    select net.http_get(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'simpati_sync_url' limit 1),
      headers := jsonb_build_object(
        'Authorization',
        'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'simpati_cron_secret' limit 1)
      ),
      timeout_milliseconds := 30000
    );
  $$
);
