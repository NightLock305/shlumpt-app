-- Shlumpt Initial Schema
-- Creates all core tables with Row Level Security

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Custom types ───────────────────────────────
create type schedule_type as enum ('school', 'work', 'college');
create type exception_type as enum ('no_school', 'late_start', 'day_off');

-- ── Profiles ───────────────────────────────────
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  timezone text default 'America/New_York',
  has_onboarded boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ── Schedules ──────────────────────────────────
create table schedules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  type schedule_type not null,
  name text not null,
  active_days text[] not null default '{"mon","tue","wed","thu","fri"}',
  year_start date,
  year_end date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table schedules enable row level security;

create policy "Users can view own schedules"
  on schedules for select using (auth.uid() = user_id);
create policy "Users can insert own schedules"
  on schedules for insert with check (auth.uid() = user_id);
create policy "Users can update own schedules"
  on schedules for update using (auth.uid() = user_id);
create policy "Users can delete own schedules"
  on schedules for delete using (auth.uid() = user_id);

-- ── Schedule Exceptions ────────────────────────
create table schedule_exceptions (
  id uuid primary key default uuid_generate_v4(),
  schedule_id uuid not null references schedules(id) on delete cascade,
  date date not null,
  exception_type exception_type not null,
  adjusted_time time,
  unique (schedule_id, date)
);

alter table schedule_exceptions enable row level security;

create policy "Users can view own schedule exceptions"
  on schedule_exceptions for select
  using (
    exists (
      select 1 from schedules
      where schedules.id = schedule_exceptions.schedule_id
      and schedules.user_id = auth.uid()
    )
  );
create policy "Users can insert own schedule exceptions"
  on schedule_exceptions for insert
  with check (
    exists (
      select 1 from schedules
      where schedules.id = schedule_exceptions.schedule_id
      and schedules.user_id = auth.uid()
    )
  );
create policy "Users can delete own schedule exceptions"
  on schedule_exceptions for delete
  using (
    exists (
      select 1 from schedules
      where schedules.id = schedule_exceptions.schedule_id
      and schedules.user_id = auth.uid()
    )
  );

-- ── Alarms ─────────────────────────────────────
create table alarms (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  hour integer not null check (hour >= 0 and hour <= 23),
  minute integer not null check (minute >= 0 and minute <= 59),
  label text not null default 'Alarm',
  enabled boolean not null default true,
  sound_id text not null default 'default',
  snooze_minutes integer not null default 9,
  vibrate boolean not null default true,
  schedule_linked boolean not null default false,
  linked_schedule_id uuid references schedules(id) on delete set null,
  custom_days text[] not null default '{"mon","tue","wed","thu","fri"}',
  smart_skip boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table alarms enable row level security;

create policy "Users can view own alarms"
  on alarms for select using (auth.uid() = user_id);
create policy "Users can insert own alarms"
  on alarms for insert with check (auth.uid() = user_id);
create policy "Users can update own alarms"
  on alarms for update using (auth.uid() = user_id);
create policy "Users can delete own alarms"
  on alarms for delete using (auth.uid() = user_id);

-- ── Indexes ────────────────────────────────────
create index idx_schedules_user on schedules(user_id);
create index idx_alarms_user on alarms(user_id);
create index idx_schedule_exceptions_schedule on schedule_exceptions(schedule_id);
create index idx_schedule_exceptions_date on schedule_exceptions(date);

-- ── Updated_at trigger ─────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at();

create trigger update_schedules_updated_at
  before update on schedules
  for each row execute function update_updated_at();

create trigger update_alarms_updated_at
  before update on alarms
  for each row execute function update_updated_at();
