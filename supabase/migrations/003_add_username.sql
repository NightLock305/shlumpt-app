-- Add username column to profiles
ALTER TABLE profiles
  ADD COLUMN username text;

-- Partial unique index: only enforce uniqueness on non-null usernames
-- This allows dashboard-created users (no username) to coexist
CREATE UNIQUE INDEX idx_profiles_username ON profiles(lower(username)) WHERE username IS NOT NULL;

-- Update trigger to include username from signup metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, display_name, username, rank)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'display_name',
    NULLIF(new.raw_user_meta_data->>'username', ''),
    'user'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to look up email by username (for login)
CREATE OR REPLACE FUNCTION public.get_email_by_username(lookup_username text)
RETURNS text AS $$
  SELECT a.email
  FROM profiles p
  JOIN auth.users a ON a.id = p.id
  WHERE lower(p.username) = lower(lookup_username)
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Grant execute to client roles
GRANT EXECUTE ON FUNCTION public.get_email_by_username(text) TO anon;
GRANT EXECUTE ON FUNCTION public.get_email_by_username(text) TO authenticated;
