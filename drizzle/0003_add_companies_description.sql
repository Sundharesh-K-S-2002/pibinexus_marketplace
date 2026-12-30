-- Add description column to companies for company profile details
ALTER TABLE "companies"
  ADD COLUMN IF NOT EXISTS "description" text;
