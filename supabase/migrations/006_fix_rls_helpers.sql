-- ─── Fix RLS Helper Functions ─────────────────────────────────────────────────
-- Problem: original functions read from auth.jwt() root claims.
--   auth_hotel_id() → auth.jwt() ->> 'hotel_id'  (always NULL without a hook)
--   auth_role()     → auth.jwt() ->> 'role'       (returns 'authenticated', not 'manager')
--
-- Root cause of broken dashboard: a JWT hook was injecting role: "manager" at
-- the JWT root, but PostgREST treats root `role` as a Postgres DB role.
-- Since "manager" is not a DB role, every query crashed with:
--   role "manager" does not exist
--
-- Fix: read hotel_id and role from app_metadata, which Supabase includes in
-- every JWT automatically. No hook required.

CREATE OR REPLACE FUNCTION auth_hotel_id()
RETURNS UUID AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'hotel_id')::UUID;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION auth_role()
RETURNS TEXT AS $$
  SELECT auth.jwt() -> 'app_metadata' ->> 'role';
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- is_staff() and is_manager() depend on auth_role() — no changes needed,
-- they will automatically use the fixed version above.

-- NOTE: The custom_access_token_hook in 005 must remain DISABLED in Supabase
-- Auth settings. Enabling it would inject role at JWT root which breaks PostgREST.
