-- ─── Custom Access Token Hook ─────────────────────────────────────────────────
-- Reads hotel_id and role from app_metadata and injects them into the JWT
-- so that RLS policies (auth_hotel_id(), auth_role(), is_staff(), is_manager())
-- can read them directly from the token.
--
-- After running this SQL in the Supabase SQL Editor:
--   Dashboard → Authentication → Hooks → Custom Access Token
--   → Enable → select schema: public, function: custom_access_token_hook

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  claims          jsonb;
  app_meta        jsonb;
BEGIN
  claims   := event -> 'claims';
  app_meta := (event -> 'user_metadata' ->> 'raw_app_meta_data')::jsonb;

  IF app_meta IS NOT NULL THEN
    IF app_meta ->> 'hotel_id' IS NOT NULL THEN
      claims := jsonb_set(claims, '{hotel_id}', app_meta -> 'hotel_id');
    END IF;
    IF app_meta ->> 'role' IS NOT NULL THEN
      claims := jsonb_set(claims, '{role}', app_meta -> 'role');
    END IF;
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Allow Supabase Auth to call this function
GRANT USAGE  ON SCHEMA public TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;
