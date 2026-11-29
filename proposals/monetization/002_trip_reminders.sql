-- Trip reminders (checklist before departure, delay claim prompt after).
-- Copy to supabase/migrations/002_trip_reminders.sql and run once.
alter table public.fs_watches
  add column if not exists booked_depart_at     date,
  add column if not exists booked_return_at     date,
  add column if not exists trip_reminders       boolean not null default true,
  add column if not exists reminder_sent_at     timestamptz,
  add column if not exists claim_prompt_sent_at timestamptz;

-- runReminders() filters on these; partial indexes keep the hourly queries cheap.
create index if not exists fs_watches_checklist_idx on public.fs_watches (booked_depart_at)
  where booked_depart_at is not null and reminder_sent_at is null and trip_reminders;
create index if not exists fs_watches_claim_idx on public.fs_watches (booked_return_at, booked_depart_at)
  where booked_depart_at is not null and claim_prompt_sent_at is null and trip_reminders;

-- Optional: count clicks per placement without third-party tracking (see docs/MONETIZATION.md, "Messen").
create table if not exists public.fs_clicks (
  id         bigserial primary key,
  watch_id   uuid references public.fs_watches(id) on delete set null,
  partner    text not null,
  placement  text not null,
  created_at timestamptz not null default now()
);
alter table public.fs_clicks enable row level security;
drop policy if exists fs_clicks_app on public.fs_clicks;
create policy fs_clicks_app on public.fs_clicks for all to anon, authenticated
  using ((select public.fs_authorized())) with check ((select public.fs_authorized()));
