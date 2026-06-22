-- Phase 5: Document Management & Customer Portal
-- Additive migrations only - does not drop data

-- 1. Add storage columns to documents table
ALTER TABLE documents ADD COLUMN IF NOT EXISTS storage_bucket TEXT DEFAULT 'documents';
ALTER TABLE documents ADD COLUMN IF NOT EXISTS storage_path TEXT;
ALTER TABLE documents ADD COLUMN IF NOT EXISTS original_filename TEXT;
ALTER TABLE documents ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE documents ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Rename file_size to size_bytes for consistency (keep both for compat)
ALTER TABLE documents ADD COLUMN IF NOT EXISTS size_bytes BIGINT;
UPDATE documents SET size_bytes = file_size WHERE size_bytes IS NULL AND file_size IS NOT NULL;

-- 3. Add indexes for document queries
CREATE INDEX IF NOT EXISTS idx_documents_storage_bucket ON documents(storage_bucket);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at);

-- 4. Customer portal user linking table
CREATE TABLE IF NOT EXISTS customer_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id, user_id)
);

-- 5. Indexes for customer_users
CREATE INDEX IF NOT EXISTS idx_customer_users_customer ON customer_users(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_users_user ON customer_users(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_users_company ON customer_users(company_id);

-- 6. Enable RLS on customer_users
ALTER TABLE customer_users ENABLE ROW LEVEL SECURITY;

-- 7. RLS for customer_users - company members can manage
CREATE POLICY "customer_users_company_select" ON customer_users
  FOR SELECT USING (company_id IN (SELECT user_company_ids()));
CREATE POLICY "customer_users_company_insert" ON customer_users
  FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));
CREATE POLICY "customer_users_company_update" ON customer_users
  FOR UPDATE USING (company_id IN (SELECT user_company_ids()));
CREATE POLICY "customer_users_company_delete" ON customer_users
  FOR DELETE USING (company_id IN (SELECT user_company_ids()));

-- 8. Portal customer can see own linked customer_users
CREATE POLICY "customer_users_self_select" ON customer_users
  FOR SELECT USING (user_id = (SELECT auth.uid()));
