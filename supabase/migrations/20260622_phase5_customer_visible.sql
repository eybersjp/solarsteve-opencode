-- Phase 5: Add is_customer_visible to documents
-- Additive migration - does not drop data

ALTER TABLE documents ADD COLUMN IF NOT EXISTS is_customer_visible BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_documents_customer_visible ON documents(is_customer_visible);
