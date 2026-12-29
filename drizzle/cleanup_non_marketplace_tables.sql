-- Safe cleanup SQL for removing non-Marketplace tables from PostgreSQL / Supabase.
-- KEPT: Marketplace & Auth tables (15) + Admin tables (businessowners_users, workspace_requests).

-- 1. Drop Buyer Disclosure & Document Tables
DROP TABLE IF EXISTS buyer_disclosure_items CASCADE;
DROP TABLE IF EXISTS buyer_disclosure_stages CASCADE;
DROP TABLE IF EXISTS document_text_redactions CASCADE;
DROP TABLE IF EXISTS document_redactions CASCADE;
DROP TABLE IF EXISTS redacted_documents CASCADE;
DROP TABLE IF EXISTS document_versions CASCADE;
DROP TABLE IF EXISTS document_access_logs CASCADE;
DROP TABLE IF EXISTS document_edit_logs CASCADE;
DROP TABLE IF EXISTS vdr_user_overrides CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;

-- 2. Drop Q&A Tables
DROP TABLE IF EXISTS qna_activity_logs CASCADE;
DROP TABLE IF EXISTS qna_messages CASCADE;
DROP TABLE IF EXISTS qna_threads CASCADE;

-- 3. Drop Communication Tables
DROP TABLE IF EXISTS message_pins CASCADE;
DROP TABLE IF EXISTS message_mentions CASCADE;
DROP TABLE IF EXISTS message_reactions CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS channel_members CASCADE;
DROP TABLE IF EXISTS communication_audit_logs CASCADE;
DROP TABLE IF EXISTS announcement_posts CASCADE;
DROP TABLE IF EXISTS communication_channels CASCADE;

-- 4. Drop Bidding Tables
DROP TABLE IF EXISTS bidding_spas CASCADE;
DROP TABLE IF EXISTS bidding_term_sheets CASCADE;
DROP TABLE IF EXISTS bidding_messages CASCADE;
DROP TABLE IF EXISTS bidding_bids CASCADE;
DROP TABLE IF EXISTS bidding_rounds CASCADE;

-- 5. Drop Deal Tasks / Workflow / Controls Audit Tables
DROP TABLE IF EXISTS deal_workflow_settings CASCADE;
DROP TABLE IF EXISTS deal_task_audit_trail CASCADE;
DROP TABLE IF EXISTS deal_task_attachments CASCADE;
DROP TABLE IF EXISTS deal_subtasks CASCADE;
DROP TABLE IF EXISTS deal_tasks CASCADE;
DROP TABLE IF EXISTS workflow_tasks CASCADE;
DROP TABLE IF EXISTS risk_issues CASCADE;
DROP TABLE IF EXISTS approvals CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS startup_views CASCADE;

-- 6. Drop Deals, Proposals, Invitations (handled in DMS)
DROP TABLE IF EXISTS dms_deal_invitations CASCADE;
DROP TABLE IF EXISTS dms_deals CASCADE;
DROP TABLE IF EXISTS dms_deal_proposals CASCADE;

-- 7. Drop Unused Workspace / Settings / Misc Tables
-- (Admin tables businessowners_users and workspace_requests are intentionally KEPT)
DROP TABLE IF EXISTS workspace_members CASCADE;
DROP TABLE IF EXISTS workspace_settings CASCADE;
DROP TABLE IF EXISTS workspaces CASCADE;
DROP TABLE IF EXISTS watermark_templates CASCADE;
DROP TABLE IF EXISTS watermark_settings CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS plans CASCADE;
DROP TABLE IF EXISTS identity_verifications CASCADE;
DROP TABLE IF EXISTS investor_profiles CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;

-- 8. Drop Documents & Folders
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS folders CASCADE;

-- 9. Drop Unused Enums
DROP TYPE IF EXISTS plan_status CASCADE;
DROP TYPE IF EXISTS permission_scope CASCADE;
DROP TYPE IF EXISTS channel_type CASCADE;
DROP TYPE IF EXISTS visibility CASCADE;
DROP TYPE IF EXISTS seller_type CASCADE;
DROP TYPE IF EXISTS verification_status CASCADE;
DROP TYPE IF EXISTS task_status CASCADE;
DROP TYPE IF EXISTS pipeline_stage CASCADE;
