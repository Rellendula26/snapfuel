-- Migration: existing SnapFuel DB → v2 schema
-- Run only if you already created tables with total_calories

alter table public.meals
  add column if not exists log_method text,
  add column if not exists ai_estimated_calories int,
  add column if not exists confirmed_calories int;

update public.meals
set
  log_method = coalesce(log_method, case when image_url is not null then 'photo_ai' else 'manual' end),
  confirmed_calories = coalesce(confirmed_calories, total_calories, 0),
  ai_estimated_calories = coalesce(ai_estimated_calories, case when image_url is not null then total_calories else null end)
where log_method is null or confirmed_calories is null;

alter table public.meals
  alter column log_method set not null,
  alter column log_method set default 'manual',
  alter column confirmed_calories set not null;

alter table public.meals drop constraint if exists meals_log_method_check;
alter table public.meals add constraint meals_log_method_check
  check (log_method in ('photo_ai', 'manual'));

alter table public.meals drop column if exists total_calories;
