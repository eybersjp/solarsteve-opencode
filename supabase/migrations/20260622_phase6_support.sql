-- Phase 6: Support Tickets
-- Additive migrations only - does not drop data

-- 1. Add missing columns to support_tickets
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS subject TEXT;
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'internal';
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

-- 2. Create support_ticket_replies table
CREATE TABLE IF NOT EXISTS support_ticket_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id),
  customer_id UUID REFERENCES customers(id),
  body TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'internal',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Indexes for support_ticket_replies
CREATE INDEX IF NOT EXISTS idx_support_replies_ticket ON support_ticket_replies(ticket_id);
CREATE INDEX IF NOT EXISTS idx_support_replies_company ON support_ticket_replies(company_id);
CREATE INDEX IF NOT EXISTS idx_support_replies_author ON support_ticket_replies(author_id);
CREATE INDEX IF NOT EXISTS idx_support_replies_created ON support_ticket_replies(created_at);

-- 4. Add unique constraint on ticket_number per company if not exists
-- First drop any existing constraint that might not be what we want
ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_ticket_number_company_key;
-- Add the constraint
ALTER TABLE support_tickets ADD CONSTRAINT support_tickets_ticket_number_company_key UNIQUE (company_id, ticket_number);

-- 5. Add ticket_number sequence tracking table
CREATE TABLE IF NOT EXISTS ticket_number_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  year INT NOT NULL,
  last_sequence INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(company_id, year)
);

CREATE INDEX IF NOT EXISTS idx_ticket_number_seq_company ON ticket_number_sequences(company_id);

-- 6. Enable RLS on support_ticket_replies
ALTER TABLE support_ticket_replies ENABLE ROW LEVEL SECURITY;

-- 7. RLS for support_ticket_replies - tenant isolation for company members
CREATE POLICY "tenant_isolation_select_support_ticket_replies" ON support_ticket_replies
  FOR SELECT USING (company_id IN (SELECT user_company_ids()));
CREATE POLICY "tenant_isolation_insert_support_ticket_replies" ON support_ticket_replies
  FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));
CREATE POLICY "tenant_isolation_update_support_ticket_replies" ON support_ticket_replies
  FOR UPDATE USING (company_id IN (SELECT user_company_ids()));
CREATE POLICY "tenant_isolation_delete_support_ticket_replies" ON support_ticket_replies
  FOR DELETE USING (company_id IN (SELECT user_company_ids()));

-- 8. Portal customer can see replies on their own tickets (customer-visible only)
CREATE POLICY "portal_customer_select_replies" ON support_ticket_replies
  FOR SELECT USING (
    ticket_id IN (
      SELECT id FROM support_tickets 
      WHERE customer_id IN (
        SELECT customer_id FROM customer_users WHERE user_id = (SELECT auth.uid())
      )
    )
  );

-- 9. Portal customer can insert replies on their own tickets
CREATE POLICY "portal_customer_insert_replies" ON support_ticket_replies
  FOR INSERT WITH CHECK (
    ticket_id IN (
      SELECT id FROM support_tickets 
      WHERE customer_id IN (
        SELECT customer_id FROM customer_users WHERE user_id = (SELECT auth.uid())
      )
    )
  );

-- 10. Portal customers can see their own tickets
CREATE POLICY "portal_customer_select_tickets" ON support_tickets
  FOR SELECT USING (
    customer_id IN (
      SELECT customer_id FROM customer_users WHERE user_id = (SELECT auth.uid())
    )
  );

-- 11. Portal customers can insert tickets linked to them
CREATE POLICY "portal_customer_insert_tickets" ON support_tickets
  FOR INSERT WITH CHECK (
    customer_id IN (
      SELECT customer_id FROM customer_users WHERE user_id = (SELECT auth.uid())
    )
  );

-- 12. Add indexes for support_tickets status and created_at queries
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at ON support_tickets(created_at);
CREATE INDEX IF NOT EXISTS idx_support_tickets_project ON support_tickets(project_id);
