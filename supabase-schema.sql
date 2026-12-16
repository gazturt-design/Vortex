-- Exécute dans Supabase → SQL Editor → Run
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  watchlist jsonb not null default '[]'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  prefs jsonb not null default '{}'::jsonb,
  manga jsonb not null default '{}'::jsonb,
  profiles jsonb not null default '[]'::jsonb,
  active_profile text,
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

drop policy if exists "user_state_select_own" on public.user_state;
drop policy if exists "user_state_insert_own" on public.user_state;
drop policy if exists "user_state_update_own" on public.user_state;

create policy "user_state_select_own" on public.user_state
  for select using (auth.uid() = user_id);
create policy "user_state_insert_own" on public.user_state
  for insert with check (auth.uid() = user_id);
create policy "user_state_update_own" on public.user_state
  for update using (auth.uid() = user_id);
