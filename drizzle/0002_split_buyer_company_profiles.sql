-- Zero-NULL normalization: move company-only buyer/investor fields into buyer_company_profiles
-- Individual buyers have NO row in buyer_company_profiles.

CREATE TABLE IF NOT EXISTS "buyer_company_profiles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "company_id" uuid NOT NULL REFERENCES "companies"("id") ON DELETE CASCADE,
  "sec_id" text,
  "aum_statement_url" text,
  "sec_registration_url" text,
  "founded_year" text,
  "team_size" text,
  "key_partners" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Preserve any existing company-only values for users linked to a company
INSERT INTO "buyer_company_profiles" (
  "user_id",
  "company_id",
  "sec_id",
  "aum_statement_url",
  "sec_registration_url",
  "founded_year",
  "team_size",
  "key_partners",
  "created_at",
  "updated_at"
)
SELECT
  bp."user_id",
  cm."company_id",
  bp."sec_id",
  bp."aum_statement_url",
  bp."sec_registration_url",
  bp."founded_year",
  bp."team_size",
  COALESCE(bp."key_partners", '[]'::jsonb),
  bp."created_at",
  now()
FROM "buyer_profiles" bp
INNER JOIN "company_members" cm ON cm."user_id" = bp."user_id"
ON CONFLICT ("user_id") DO NOTHING;

-- Remove company-only columns from buyer_profiles
ALTER TABLE "buyer_profiles"
  DROP COLUMN IF EXISTS "sec_id",
  DROP COLUMN IF EXISTS "aum_statement_url",
  DROP COLUMN IF EXISTS "sec_registration_url",
  DROP COLUMN IF EXISTS "founded_year",
  DROP COLUMN IF EXISTS "team_size",
  DROP COLUMN IF EXISTS "key_partners";
