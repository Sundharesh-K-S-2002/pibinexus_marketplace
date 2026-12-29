-- Final schema cleanup & constraint hardening for pibinexus_marketplace
BEGIN;

-- 1. Drop unused legacy tables
DROP TABLE IF EXISTS invitations CASCADE;
DROP TABLE IF EXISTS user_groups CASCADE;
DROP TABLE IF EXISTS groups CASCADE;
DROP TABLE IF EXISTS workspace_requests CASCADE;

-- 2. Remove unused/problematic columns
ALTER TABLE login_history DROP COLUMN IF EXISTS company_id;
ALTER TABLE businessowners_users DROP COLUMN IF EXISTS global_storage_limit_gb;

-- 3. Expand auth_activity_logs event_type CHECK constraint
ALTER TABLE auth_activity_logs DROP CONSTRAINT IF EXISTS auth_activity_logs_event_type_check;
ALTER TABLE auth_activity_logs
  ADD CONSTRAINT auth_activity_logs_event_type_check
  CHECK (event_type = ANY (ARRAY['LOGIN'::text, 'SIGNUP'::text, 'PASSWORD_RESET_REQUEST'::text, 'PASSWORD_RESET'::text]));

-- 4. Enforce 1-to-1 UNIQUE(user_id) on buyer_profiles and seller_profiles
ALTER TABLE buyer_profiles
  ADD CONSTRAINT buyer_profiles_user_id_unique UNIQUE (user_id);

ALTER TABLE seller_profiles
  ADD CONSTRAINT seller_profiles_user_id_unique UNIQUE (user_id);

-- 5. Enforce NOT NULL on dms_projects.owner_user_id
ALTER TABLE dms_projects
  ALTER COLUMN owner_user_id SET NOT NULL;

COMMIT;
