-- Remove legacy VDR/NDA/workspace/duplicate columns from users and companies
BEGIN;

ALTER TABLE users
  DROP COLUMN IF EXISTS nda_status,
  DROP COLUMN IF EXISTS nda_accepted_at,
  DROP COLUMN IF EXISTS request_status,
  DROP COLUMN IF EXISTS workspace_id,
  DROP COLUMN IF EXISTS nda_signature_path,
  DROP COLUMN IF EXISTS nda_signature_url,
  DROP COLUMN IF EXISTS nda_signature_type,
  DROP COLUMN IF EXISTS nda_ip_address,
  DROP COLUMN IF EXISTS nda_user_id,
  DROP COLUMN IF EXISTS is_broker,
  DROP COLUMN IF EXISTS referral_source,
  DROP COLUMN IF EXISTS investor_type,
  DROP COLUMN IF EXISTS company_type;

ALTER TABLE companies
  DROP COLUMN IF EXISTS nda_text,
  DROP COLUMN IF EXISTS proof_of_authority_url,
  DROP COLUMN IF EXISTS license_number,
  DROP COLUMN IF EXISTS additional_document_url;

COMMIT;
