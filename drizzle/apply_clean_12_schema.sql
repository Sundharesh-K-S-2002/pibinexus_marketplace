-- Apply clean, normalized 12-table Marketplace schema to Supabase
-- Preserves existing rows in businessowners_users.
BEGIN;

-- 1. Drop old non-admin tables (currently empty)
DROP TABLE IF EXISTS dms_inbox_messages CASCADE;
DROP TABLE IF EXISTS dms_teasers CASCADE;
DROP TABLE IF EXISTS project_companies CASCADE;
DROP TABLE IF EXISTS dms_projects CASCADE;
DROP TABLE IF EXISTS buyer_profiles CASCADE;
DROP TABLE IF EXISTS seller_profiles CASCADE;
DROP TABLE IF EXISTS company_profiles CASCADE;
DROP TABLE IF EXISTS company_members CASCADE;
DROP TABLE IF EXISTS auth_activity_logs CASCADE;
DROP TABLE IF EXISTS login_history CASCADE;
DROP TABLE IF EXISTS email_otps CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS companies CASCADE;

-- 2. Drop old enums
DROP TYPE IF EXISTS company_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS user_status CASCADE;
DROP TYPE IF EXISTS user_verification_status CASCADE;
DROP TYPE IF EXISTS marketplace_role CASCADE;
DROP TYPE IF EXISTS account_type CASCADE;
DROP TYPE IF EXISTS account_status CASCADE;
DROP TYPE IF EXISTS company_member_role CASCADE;
DROP TYPE IF EXISTS listing_status CASCADE;

-- 3. Create clean enums
CREATE TYPE public.marketplace_role AS ENUM (
  'buyer',
  'seller',
  'fund_investor',
  'fund_raiser'
);

CREATE TYPE public.account_type AS ENUM (
  'individual',
  'company'
);

CREATE TYPE public.account_status AS ENUM (
  'pending_verification',
  'active',
  'rejected',
  'suspended'
);

CREATE TYPE public.company_member_role AS ENUM (
  'owner',
  'member',
  'advisor'
);

CREATE TYPE public.listing_status AS ENUM (
  'draft',
  'active',
  'archived'
);

-- Shared trigger for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Core identity & organizations
CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role public.marketplace_role NOT NULL,
  account_type public.account_type NOT NULL DEFAULT 'individual',
  status public.account_status NOT NULL DEFAULT 'pending_verification',
  phone_number text,
  job_title text,
  investment_range text,
  two_fa_enabled boolean NOT NULL DEFAULT false,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company_type text,
  website_url text,
  linkedin_url text,
  operation_type text,
  country text,
  state_region text,
  city text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.company_members (
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  member_role public.company_member_role NOT NULL DEFAULT 'owner',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, company_id)
);

-- 5. Role profiles (1-to-1 with users)
CREATE TABLE public.buyer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  buyer_role text,
  sec_id text,
  aum_statement_url text,
  sec_registration_url text,
  company_description text,
  founded_year text,
  headquarters text,
  capital_value text,
  team_size text,
  key_partners jsonb NOT NULL DEFAULT '[]'::jsonb,
  funding_source text,
  target_industries jsonb NOT NULL DEFAULT '[]'::jsonb,
  revenue_range text,
  ebitda_range text,
  equity_range text,
  geography text,
  ownership_stake_sought jsonb NOT NULL DEFAULT '[]'::jsonb,
  business_traits_wanted text,
  management_preference jsonb NOT NULL DEFAULT '[]'::jsonb,
  financing_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
  timeline_to_close_days integer,
  deal_breakers text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.seller_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  seller_role text,
  license_number text,
  proof_of_authority_url text,
  additional_document_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Marketplace listings, teasers & messaging
CREATE TABLE public.dms_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  project_type text,
  description text,
  status public.listing_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.project_companies (
  project_id uuid NOT NULL REFERENCES public.dms_projects(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, company_id)
);

CREATE TABLE public.dms_teasers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL UNIQUE REFERENCES public.dms_projects(id) ON DELETE CASCADE,
  business_model text,
  industry text,
  sub_industry text,
  year_founded text,
  employees text,
  legal_structure text,
  headquarters text,
  operations_location jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_customer_count integer,
  top_customer_percent_revenue text,
  revenue text,
  revenue_band text,
  ebitda_band text,
  profitability_ebitda_percent text,
  gross_margin_percent text,
  net_profit text,
  recurring_revenue_percent text,
  growth_rate_percent text,
  debt_on_business text,
  working_capital text,
  add_backs text,
  investment_mandate text,
  business_summary text,
  key_highlights text,
  asking_price text,
  valuation_expectation text,
  preferred_buyer_types jsonb NOT NULL DEFAULT '[]'::jsonb,
  reason_for_sale text,
  profit_and_loss_url text,
  balance_sheet_url text,
  status public.listing_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.dms_inbox_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  text text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_inbox_recipient_created ON public.dms_inbox_messages (recipient_id, created_at DESC);
CREATE INDEX idx_inbox_sender_created ON public.dms_inbox_messages (sender_id, created_at DESC);

-- 7. Auth, OTP & audit logs
CREATE TABLE public.email_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  otp text NOT NULL,
  expires_at timestamptz NOT NULL,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_email_otps_email ON public.email_otps (email, created_at DESC);

CREATE TABLE public.auth_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  email text NOT NULL,
  event_type text NOT NULL CHECK (
    event_type IN ('LOGIN', 'SIGNUP', 'PASSWORD_RESET_REQUEST', 'PASSWORD_RESET')
  ),
  status text NOT NULL CHECK (status IN ('SUCCESS', 'FAILURE')),
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Preserve & clean platform admin table
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'businessowners_users' AND column_name = 'password'
  ) THEN
    ALTER TABLE public.businessowners_users RENAME COLUMN password TO password_hash;
  END IF;
END $$;

ALTER TABLE public.businessowners_users ALTER COLUMN role SET NOT NULL;
ALTER TABLE public.businessowners_users ALTER COLUMN created_at SET NOT NULL;

COMMIT;
