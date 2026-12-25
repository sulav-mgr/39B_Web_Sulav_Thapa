ALTER TABLE users
  ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;

CREATE INDEX IF NOT EXISTS idx_users_role_created_at
  ON users(role, created_at DESC);
