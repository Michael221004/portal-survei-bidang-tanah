-- SIMPATI: izin hapus satu data survei untuk administrator saja.
-- Jalankan sekali di Supabase Dashboard > SQL Editor.
-- RLS tetap aktif dan role authenticated tidak diberi hak DELETE langsung.

create or replace function public.admin_delete_survey_submission(
  p_submission_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Autentikasi diperlukan untuk menghapus data.';
  end if;

  if not exists (
    select 1
    from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = 'admin'
  ) then
    raise exception 'Hanya administrator yang boleh menghapus data survei.';
  end if;

  delete from public.survey_submissions
  where id = p_submission_id;

  return found;
end;
$$;

revoke all on function public.admin_delete_survey_submission(uuid) from public;
revoke all on function public.admin_delete_survey_submission(uuid) from anon;
grant execute on function public.admin_delete_survey_submission(uuid) to authenticated;
