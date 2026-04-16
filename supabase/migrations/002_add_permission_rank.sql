-- Add permission rank system
-- Ranks: user (default) → moderator → admin

create type user_rank as enum ('user', 'moderator', 'admin');

alter table profiles
  add column rank user_rank not null default 'user';

-- Update trigger to set rank on new user creation
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, display_name, rank)
  values (new.id, new.raw_user_meta_data->>'display_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

-- Replace update policy to prevent non-admins from changing their own rank
drop policy if exists "Users can update own profile" on profiles;

create policy "Users can update own profile fields"
  on profiles for update
  using (auth.uid() = id)
  with check (
    rank = (select rank from profiles where id = auth.uid())
    or (select rank from profiles where id = auth.uid()) = 'admin'
  );
