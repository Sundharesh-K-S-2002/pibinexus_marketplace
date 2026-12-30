-- Remove seller_role from seller_profiles (users.role already stores seller / fund_raiser)
ALTER TABLE "seller_profiles"
  DROP COLUMN IF EXISTS "seller_role";
