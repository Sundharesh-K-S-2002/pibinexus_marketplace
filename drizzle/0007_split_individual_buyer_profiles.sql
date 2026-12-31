-- Zero-NULL separation (Option 1):
-- 1. Create individual_buyer_profiles (strictly for individual buyer & fund_investor accounts)
-- 2. Backfill existing individual rows (bio, location) from investment_mandates
-- 3. Backfill any legacy company description/city from investment_mandates into companies
-- 4. Drop company_description & headquarters from investment_mandates

CREATE TABLE IF NOT EXISTS "individual_buyer_profiles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "bio" text,
  "location" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'investment_mandates' AND column_name = 'company_description'
  ) THEN
    -- Preserve individual buyer/investor bio & location in individual_buyer_profiles
    INSERT INTO "individual_buyer_profiles" ("user_id", "bio", "location", "created_at", "updated_at")
    SELECT
      im."user_id",
      im."company_description",
      im."headquarters",
      im."created_at",
      now()
    FROM "investment_mandates" im
    JOIN "users" u ON u."id" = im."user_id"
    WHERE u."account_type" = 'individual'
      AND (im."company_description" IS NOT NULL OR im."headquarters" IS NOT NULL)
    ON CONFLICT ("user_id") DO NOTHING;

    -- Preserve any legacy company description/headquarters into companies (only when companies field is empty)
    UPDATE "companies" c
    SET
      "description" = COALESCE(NULLIF(btrim(c."description"), ''), im."company_description"),
      "city" = COALESCE(NULLIF(btrim(c."city"), ''), im."headquarters"),
      "updated_at" = now()
    FROM "company_members" cm
    JOIN "investment_mandates" im ON im."user_id" = cm."user_id"
    JOIN "users" u ON u."id" = cm."user_id"
    WHERE cm."company_id" = c."id"
      AND u."account_type" = 'company'
      AND (
        (im."company_description" IS NOT NULL AND (c."description" IS NULL OR btrim(c."description") = ''))
        OR (im."headquarters" IS NOT NULL AND (c."city" IS NULL OR btrim(c."city") = ''))
      );
  END IF;
END $$;

ALTER TABLE "investment_mandates"
  DROP COLUMN IF EXISTS "company_description",
  DROP COLUMN IF EXISTS "headquarters";
