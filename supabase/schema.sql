-- SnapFuel database schema (fresh install)
-- Run in Supabase SQL Editor after creating a project

create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text,
  meal_name text not null,
  log_method text not null check (log_method in ('photo_ai', 'manual')) default 'manual',
  ai_estimated_calories int,
  confirmed_calories int not null default 0,
  protein_g numeric not null default 0,
  carbs_g numeric not null default 0,
  fat_g numeric not null default 0,
  confidence text check (confidence in ('low', 'medium', 'high')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  name text not null,
  estimated_serving text,
  calories int not null default 0,
  protein_g numeric not null default 0,
  carbs_g numeric not null default 0,
  fat_g numeric not null default 0
);

create table if not exists public.garmin_daily_summary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  active_calories int not null default 0,
  resting_calories int not null default 0,
  total_calories_burned int not null default 0,
  steps int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.garmin_daily_summary enable row level security;

create policy "Users manage own meals"
  on public.meals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own meal items"
  on public.meal_items for all
  using (
    exists (
      select 1 from public.meals m
      where m.id = meal_items.meal_id and m.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.meals m
      where m.id = meal_items.meal_id and m.user_id = auth.uid()
    )
  );

create policy "Users manage own garmin summaries"
  on public.garmin_daily_summary for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Storage: create public bucket "meal-images" in Dashboard, then run storage.sql
