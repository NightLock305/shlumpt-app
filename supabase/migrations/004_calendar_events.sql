-- Calendar Events table for in-app event creation
create table calendar_events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  is_all_day boolean default false,
  color_category text default 'personal',
  alarm_enabled boolean default false,
  alarm_offset_minutes integer default 15,
  is_favorited boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table calendar_events enable row level security;

create policy "Users can view own events"
  on calendar_events for select using (auth.uid() = user_id);
create policy "Users can insert own events"
  on calendar_events for insert with check (auth.uid() = user_id);
create policy "Users can update own events"
  on calendar_events for update using (auth.uid() = user_id);
create policy "Users can delete own events"
  on calendar_events for delete using (auth.uid() = user_id);

create index idx_calendar_events_user on calendar_events(user_id);
create index idx_calendar_events_start on calendar_events(start_time);
