-- Clean schema refactor:
-- 1. Split users.name -> users.first_name + users.last_name
-- 2. Add companies.logo_url + companies.banner_url (shared across all company accounts)
-- 3. Rename buyer_company_profiles -> buyer_investor_company_profiles
-- 4. Rename buyer_profiles -> investment_mandates
--    and rename capital_value -> capital_available, geography -> target_geography
--    (keeps all existing data intact)

BEGIN;

-- 1. users: first_name / last_name
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "first_name" text,
  ADD COLUMN IF NOT EXISTS "last_name" text;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'name'
  ) THEN
    UPDATE "users"
    SET
      "first_name" = COALESCE(NULLIF(split_part(btrim("name"), ' ', 1), ''), 'User'),
      "last_name" = btrim(regexp_replace(btrim("name"), '^\S+\s*', ''))
    WHERE "first_name" IS NULL OR "last_name" IS NULL;

    ALTER TABLE "users" DROP COLUMN "name";
  END IF;
END $$;

UPDATE "users" SET "first_name" = 'User' WHERE "first_name" IS NULL;
UPDATE "users" SET "last_name" = '' WHERE "last_name" IS NULL;

ALTER TABLE "users"
  ALTER COLUMN "first_name" SET NOT NULL,
  ALTER COLUMN "last_name" SET NOT NULL;

-- 2. companies: logo_url, banner_url
ALTER TABLE "companies"
  ADD COLUMN IF NOT EXISTS "logo_url" text,
  ADD COLUMN IF NOT EXISTS "banner_url" text;

-- 3. Rename buyer_company_profiles -> buyer_investor_company_profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'buyer_company_profiles'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'buyer_investor_company_profiles'
  ) THEN
    ALTER TABLE "buyer_company_profiles" RENAME TO "buyer_investor_company_profiles";
  END IF;
END $$;

-- 4. Rename buyer_profiles -> investment_mandates + column renames
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'buyer_profiles'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'investment_mandates'
  ) THEN
    ALTER TABLE "buyer_profiles" RENAME TO "investment_mandates";
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'investment_mandates' AND column_name = 'capital_value'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'investment_mandates' AND column_name = 'capital_available'
  ) THEN
    ALTER TABLE "investment_mandates" RENAME COLUMN "capital_value" TO "capital_available";
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'investment_mandates' AND column_name = 'geography'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'investment_mandates' AND column_name = 'target_geography'
  ) THEN
    ALTER TABLE "investment_mandates" RENAME COLUMN "geography" TO "target_geography";
  END IF;
END $$;

COMMIT;
