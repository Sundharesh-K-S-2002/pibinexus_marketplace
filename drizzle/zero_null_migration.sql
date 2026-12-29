-- Zero-NULL Production Schema Migration for pibinexus_marketplace
-- Converts nullable company_id links into strict join tables:
--   company_members (user_id, company_id, member_role)
--   project_companies (project_id, company_id)
-- Moves account_type & verification_status onto users.
-- Drops nullable company_id from users, buyer_profiles, seller_profiles, dms_projects.

BEGIN;

-- 1. Create enums (idempotent)
DO $$ BEGIN
  CREATE TYPE account_type AS ENUM ('individual', 'company');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE user_verification_status AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE company_member_role AS ENUM ('owner', 'member', 'advisor');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Add new NOT NULL columns to users
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_type account_type NOT NULL DEFAULT 'individual';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS verification_status user_verification_status NOT NULL DEFAULT 'pending';

-- 3. Create company_members join table (zero NULLs)
CREATE TABLE IF NOT EXISTS company_members (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  member_role company_member_role NOT NULL DEFAULT 'owner',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, company_id)
);

-- 4. Create project_companies join table (zero NULLs)
CREATE TABLE IF NOT EXISTS project_companies (
  project_id uuid NOT NULL REFERENCES dms_projects(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, company_id)
);

-- 5. Add owner_user_id to dms_projects
ALTER TABLE dms_projects
  ADD COLUMN IF NOT EXISTS owner_user_id uuid REFERENCES users(id) ON DELETE CASCADE;

-- 6. Backfill company_members & users from existing company_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'company_id'
  ) THEN
    INSERT INTO company_members (user_id, company_id, member_role)
    SELECT
      u.id,
      u.company_id,
      CASE
        WHEN u.role IN ('super_admin', 'guest_admin') THEN 'owner'::company_member_role
        ELSE 'member'::company_member_role
      END
    FROM users u
    INNER JOIN companies c ON c.id = u.company_id
    WHERE u.company_id IS NOT NULL
    ON CONFLICT (user_id, company_id) DO NOTHING;

    UPDATE users u
    SET
      account_type = 'company'::account_type,
      verification_status = CASE
        WHEN c.status = 'active' THEN 'verified'::user_verification_status
        WHEN c.status = 'rejected' THEN 'rejected'::user_verification_status
        ELSE 'pending'::user_verification_status
      END,
      dms_role = COALESCE(u.dms_role, LOWER(c.dms_role))
    FROM companies c
    WHERE u.company_id = c.id;
  END IF;
END $$;

-- 7. Backfill project_companies & dms_projects.owner_user_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'dms_projects' AND column_name = 'company_id'
  ) THEN
    INSERT INTO project_companies (project_id, company_id)
    SELECT p.id, p.company_id
    FROM dms_projects p
    INNER JOIN companies c ON c.id = p.company_id
    WHERE p.company_id IS NOT NULL
    ON CONFLICT (project_id, company_id) DO NOTHING;

    UPDATE dms_projects p
    SET owner_user_id = sub.user_id
    FROM (
      SELECT DISTINCT ON (cm.company_id) cm.company_id, cm.user_id
      FROM company_members cm
      INNER JOIN users u ON u.id = cm.user_id
      ORDER BY cm.company_id, (u.role = 'super_admin') DESC, cm.created_at ASC
    ) sub
    WHERE p.company_id = sub.company_id
      AND p.owner_user_id IS NULL;
  END IF;
END $$;

-- 8. Drop nullable company_id columns (Zero-NULL normalization)
ALTER TABLE users DROP COLUMN IF EXISTS company_id CASCADE;
ALTER TABLE buyer_profiles DROP COLUMN IF EXISTS company_id CASCADE;
ALTER TABLE seller_profiles DROP COLUMN IF EXISTS company_id CASCADE;
ALTER TABLE dms_projects DROP COLUMN IF EXISTS company_id CASCADE;

COMMIT;
