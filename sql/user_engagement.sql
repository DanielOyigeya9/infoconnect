-- ==========================================================
-- OPINIX — Daily Spin & Streaks
-- Run this once in the Supabase SQL editor.
-- ==========================================================
--
-- This table stores each user's engagement state:
--   • current / longest daily check-in streak
--   • when they last spun
--   • lifetime spin count
--
-- The Daily Spin doubles as the daily "check-in" that drives
-- the streak. All reads/writes go through the app's API routes
-- using the service-role (admin) client, so Row Level Security
-- stays ON with no public policies.

create table if not exists public.user_engagement (
  user_id         uuid        primary key references auth.users (id) on delete cascade,

  current_streak  integer     not null default 0,
  longest_streak  integer     not null default 0,

  last_spin_date  date,                       -- UTC calendar day of last spin
  total_spins     integer     not null default 0,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Keep updated_at fresh on every write.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_engagement_set_updated_at
  on public.user_engagement;

create trigger user_engagement_set_updated_at
  before update on public.user_engagement
  for each row execute function public.set_updated_at();

-- Lock the table down. The service role bypasses RLS, so the
-- app keeps working while no anon/authenticated access is allowed.
alter table public.user_engagement enable row level security;
