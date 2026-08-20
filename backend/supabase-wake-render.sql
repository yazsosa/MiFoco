-- Despierta el servicio gratuito de Render antes de enviar recordatorios.
-- Supabase ejecuta los cron en UTC:
--   11:52 UTC = 08:52 en Argentina
--   12:12 UTC = 09:12 en Argentina

create extension if not exists pg_net
with schema extensions;

create extension if not exists pg_cron;

do $$
declare
  existing_job_id bigint;
begin
  for existing_job_id in
    select jobid
    from cron.job
    where jobname in (
      'mifacu-wake-before-reminders',
      'mifacu-wake-reminders-backup'
    )
  loop
    perform cron.unschedule(existing_job_id);
  end loop;
end
$$;

select cron.schedule(
  'mifacu-wake-before-reminders',
  '52 11 * * *',
  $$
    select net.http_get(
      url := 'https://mifacu-yazsosa.onrender.com/api/health',
      params := '{"source":"supabase-cron-before"}'::jsonb,
      timeout_milliseconds := 90000
    );
  $$
);

select cron.schedule(
  'mifacu-wake-reminders-backup',
  '12 12 * * *',
  $$
    select net.http_get(
      url := 'https://mifacu-yazsosa.onrender.com/api/health',
      params := '{"source":"supabase-cron-backup"}'::jsonb,
      timeout_milliseconds := 90000
    );
  $$
);

-- La consulta final muestra los dos trabajos instalados.
select jobid, jobname, schedule, active
from cron.job
where jobname in (
  'mifacu-wake-before-reminders',
  'mifacu-wake-reminders-backup'
)
order by jobname;
