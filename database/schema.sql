-- ============================================================
-- DPL – DEVJINAGAR PREMIER LEAGUE · SEASON 2
-- Complete Supabase / PostgreSQL database setup
-- Run this ONCE in: Supabase Dashboard -> SQL Editor -> New query
-- ============================================================

-- ------------------------------------------------------------
-- 1. PLAYERS TABLE
-- ------------------------------------------------------------
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  registration_id text unique not null,
  first_name text not null,
  last_name text not null,
  age integer not null check (age between 5 and 80),
  role text not null check (role in ('Batsman','Bowler','All Rounder','Wicket Keeper')),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  photo_url text,
  photo_path text,
  fee_agreed boolean not null default false check (fee_agreed = true),
  guardian_name text,
  guardian_mobile text,
  registration_status text not null default 'REGISTERED' check (registration_status in ('REGISTERED','REJECTED')),
  auction_status text not null default 'AVAILABLE' check (auction_status in ('AVAILABLE','SOLD','UNSOLD')),
  purchasing_team text,
  fee_status text not null default 'PENDING' check (fee_status in ('PENDING','PAID')),
  sold_amount integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists players_mobile_idx on public.players (mobile);
create index if not exists players_role_idx on public.players (role);
create index if not exists players_auction_status_idx on public.players (auction_status);
create index if not exists players_created_at_idx on public.players (created_at desc);

-- ------------------------------------------------------------
-- 2. ADMIN USERS TABLE
-- ------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. SETTINGS TABLE (registration open/closed, auction teams)
-- ------------------------------------------------------------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.settings (key, value) values
  ('registration_open', 'true'::jsonb),
  ('auction_teams', '["DEVADHIRAJ WARRIORS","ROYAL STRIKERS","THUNDER ELEVEN","GOLDEN SPARTANS","BLUE TITANS"]'::jsonb)
on conflict (key) do nothing;

-- ------------------------------------------------------------
-- 4. AUTO-GENERATE REGISTRATION IDs  (DPL2-00001, DPL2-00002 ...)
-- ------------------------------------------------------------
create or replace function public.generate_registration_id()
returns trigger as $$
declare
  next_num bigint;
begin
  select coalesce(max(substring(registration_id from 6)::bigint), 0) + 1
    into next_num
    from public.players
   where registration_id ~ '^DPL2-[0-9]+$';
  new.registration_id := 'DPL2-' || lpad(next_num::text, 5, '0');
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_registration_id on public.players;
create trigger trg_registration_id
  before insert on public.players
  for each row
  when (new.registration_id is null or new.registration_id = '')
  execute function public.generate_registration_id();

-- updated_at auto-touch
drop trigger if exists trg_players_updated_at on public.players;
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

create trigger trg_players_updated_at
  before update on public.players
  for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
--    * Public (anon key) CANNOT read player data at all.
--    * All reads/writes happen server-side with the service-role key.
--    * settings are publicly readable (registration open flag is
--      needed by the landing page) but writable only by server.
-- ------------------------------------------------------------
alter table public.players enable row level security;
alter table public.admin_users enable row level security;
alter table public.settings enable row level security;

-- No policies on players => anon/authenticated can do NOTHING with it.
-- (Service-role key bypasses RLS and is only used on the server.)

drop policy if exists public_settings_read on public.settings;
create policy public_settings_read on public.settings
  for select using (true);

-- Double guard: revoke direct table grants from anon/authenticated
revoke all on public.players from anon, authenticated;
revoke all on public.admin_users from anon, authenticated;

-- ------------------------------------------------------------
-- 6. STORAGE BUCKET for player photos + sponsor logos
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('player-photos', 'player-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('sponsor-logos', 'sponsor-logos', true)
on conflict (id) do nothing;

-- player-photos: private. No anon policies => only service role can access.
-- Admin reads photos through the server (signed URLs), never public URLs.

-- sponsor-logos: public read (logos are displayed on the site)
drop policy if exists "Public read sponsor logos" on storage.objects;
create policy "Public read sponsor logos" on storage.objects
  for select using (bucket_id = 'sponsor-logos');

-- ------------------------------------------------------------
-- 7. CREATE THE FIRST ADMIN ACCOUNT
--    The app's /api/admin/bootstrap endpoint also can create the
--    first admin if none exists — this SQL gives you one directly.
--    IMPORTANT: before running this, replace the hash below with a
--    bcrypt hash of YOUR chosen password (see README section 5).
--    The hash below corresponds to password: ChangeMe-DPL2
-- ------------------------------------------------------------
insert into public.admin_users (username, password_hash)
values (
  'admin',
  '$2a$10$7l6ha1bf5cMYpn0dEjRCRe9Zu4iEXr8FffsP2odH4oscbdzu5LxqS'
)
on conflict (username) do nothing;

-- ✅ DONE. Next: create a Supabase Storage bucket check -> README.
