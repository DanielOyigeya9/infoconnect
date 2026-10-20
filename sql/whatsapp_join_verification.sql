-- =====================================================
-- WhatsApp Community Join verification.
--
-- Backs the dashboard "Join our WhatsApp" card:
--   user joins the group -> submits the number they
--   joined with -> admin checks the group participants
--   list and verifies -> $0.20 is credited.
--
-- Idempotent: safe to re-run any time in the Supabase
-- SQL editor.
-- =====================================================

create table if not exists public.whatsapp_join_requests (
  id uuid primary key default gen_random_uuid(),

  -- One claim per person, forever.
  user_id uuid not null
    references public.profiles(id)
    on delete cascade,

  -- The WhatsApp number used inside the group.
  phone text not null,

  status text not null
    default 'pending'
    check (status in ('pending', 'verified', 'declined')),

  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid
);

create index if not exists whatsapp_join_requests_status_idx
  on public.whatsapp_join_requests (status);

-- One claim per user, enforced at the DB level.
create unique index if not exists whatsapp_join_requests_user_key
  on public.whatsapp_join_requests (user_id);

-- ------------------------------------------------------------
-- RLS: users can see + create their own claim.
-- Reviewing happens through the service-role admin client,
-- which bypasses RLS — no update policy is granted to users.
-- ------------------------------------------------------------

alter table public.whatsapp_join_requests enable row level security;

drop policy if exists "Users can view own whatsapp join claim"
  on public.whatsapp_join_requests;

create policy "Users can view own whatsapp join claim"
  on public.whatsapp_join_requests
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own whatsapp join claim"
  on public.whatsapp_join_requests;

create policy "Users can create own whatsapp join claim"
  on public.whatsapp_join_requests
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- A declined user may re-claim (flip their own declined
-- row back to pending), but nothing else.
drop policy if exists "Users can reclaim after decline"
  on public.whatsapp_join_requests;

create policy "Users can reclaim after decline"
  on public.whatsapp_join_requests
  for update
  to authenticated
  using (auth.uid() = user_id and status = 'declined')
  with check (status = 'pending');
