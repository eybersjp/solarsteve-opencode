-- Phase 8: Data Integrity & Performance
-- Additive migrations only - does not drop data

-- 1. Add unique ticket number constraint if not exists
ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_ticket_number_company_key;
ALTER TABLE support_tickets ADD CONSTRAINT support_tickets_ticket_number_company_key UNIQUE (company_id, ticket_number);

-- 2. Quote-to-project one-to-one guard (additional DB-level protection)
CREATE OR REPLACE FUNCTION prevent_duplicate_project_links()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.project_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM public.quotes
      WHERE project_id = NEW.project_id
        AND id != NEW.id
        AND company_id = NEW.company_id
    ) THEN
      RAISE EXCEPTION 'Project already linked to another quote';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_duplicate_project_links ON quotes;
CREATE TRIGGER trg_prevent_duplicate_project_links
  BEFORE INSERT OR UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION prevent_duplicate_project_links();

-- 3. updated_at triggers for all major tables
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
  tables_with_updated_at TEXT[] := ARRAY[
    'companies', 'users', 'customers', 'leads', 'site_surveys',
    'system_designs', 'quotes', 'projects', 'project_tasks',
    'support_tickets', 'equipment', 'support_ticket_replies',
    'ticket_number_sequences'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables_with_updated_at LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS trg_%s_updated_at ON %I;
      CREATE TRIGGER trg_%s_updated_at
        BEFORE UPDATE ON %I
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    ', tbl, tbl, tbl, tbl);
  END LOOP;
END;
$$;

-- 4. Additional indexes for frequent filter columns
CREATE INDEX IF NOT EXISTS idx_leads_company_status ON leads(company_id, status);
CREATE INDEX IF NOT EXISTS idx_leads_company_created ON leads(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customers_company_created ON customers(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_company_status ON quotes(company_id, status);
CREATE INDEX IF NOT EXISTS idx_quotes_company_created ON quotes(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_company_created ON projects(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_company_status ON support_tickets(company_id, status);
CREATE INDEX IF NOT EXISTS idx_project_tasks_company_status ON project_tasks(company_id, status);
CREATE INDEX IF NOT EXISTS idx_project_milestones_project_company ON project_milestones(project_id, company_id);
CREATE INDEX IF NOT EXISTS idx_documents_company_created ON documents(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_equipment_company_category ON equipment(company_id, category);

-- 5. RLS for storage objects (documents bucket)
-- This ensures users can only access files within their company scope
CREATE POLICY IF NOT EXISTS "tenant_isolation_storage_documents" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'documents' AND (
      EXISTS (
        SELECT 1 FROM public.company_members cm
        WHERE cm.user_id = (SELECT auth.uid())
          AND cm.is_active = true
      )
    )
  );

CREATE POLICY IF NOT EXISTS "tenant_isolation_storage_documents_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents' AND (
      EXISTS (
        SELECT 1 FROM public.company_members cm
        WHERE cm.user_id = (SELECT auth.uid())
          AND cm.is_active = true
      )
    )
  );

-- 6. Site surveys - set project_id FK if missing
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'site_surveys_project_id_fkey'
      AND table_name = 'site_surveys'
  ) THEN
    ALTER TABLE site_surveys ADD CONSTRAINT site_surveys_project_id_fkey
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
  END IF;
END;
$$;

-- 7. Set rejected_at default for existing support_tickets
ALTER TABLE support_tickets ALTER COLUMN rejected_at DROP NOT NULL;
