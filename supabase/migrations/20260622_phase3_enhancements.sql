-- Phase 3: Quotes & Projects enhancements
-- Additive migrations only - does not drop data

-- 1. Add on_hold and cancelled to project_status enum
ALTER TYPE project_status ADD VALUE IF NOT EXISTS 'on_hold';
ALTER TYPE project_status ADD VALUE IF NOT EXISTS 'cancelled';

-- 2. Add rejected_at and expired_at to quotes table
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE quotes ADD COLUMN IF NOT EXISTS expired_at TIMESTAMPTZ;

-- 3. Add unique constraint on quote_number per company
-- Remove existing non-unique constraint if exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_quotes_company_number'
  ) THEN
    ALTER TABLE quotes ADD CONSTRAINT uq_quotes_company_number UNIQUE (company_id, quote_number);
  END IF;
END $$;

-- 4. Add unique constraint on project_number per company
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_projects_company_number'
  ) THEN
    ALTER TABLE projects ADD CONSTRAINT uq_projects_company_number UNIQUE (company_id, project_number);
  END IF;
END $$;

-- 5. Add index on quote status for dashboard queries
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_accepted_at ON quotes(accepted_at);
CREATE INDEX IF NOT EXISTS idx_project_milestones_company ON project_milestones(company_id);
CREATE INDEX IF NOT EXISTS idx_project_milestones_completed ON project_milestones(is_completed);

-- 6. RPC: Get next quote sequence for a company
CREATE OR REPLACE FUNCTION get_next_quote_sequence(p_company_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  last_number TEXT;
  last_seq INTEGER;
BEGIN
  SELECT quote_number INTO last_number
  FROM public.quotes
  WHERE company_id = p_company_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF last_number IS NULL THEN
    RETURN 1;
  END IF;

  last_seq := (regexp_match(last_number, '-(\d+)$'))[1]::INTEGER;
  RETURN COALESCE(last_seq, 0) + 1;
END;
$$;

-- 7. RPC: Get next project sequence for a company and year
CREATE OR REPLACE FUNCTION get_next_project_sequence(p_company_id UUID, p_year INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  last_number TEXT;
  last_seq INTEGER;
BEGIN
  SELECT project_number INTO last_number
  FROM public.projects
  WHERE company_id = p_company_id
    AND project_number LIKE 'P-' || p_year::TEXT || '-%'
  ORDER BY created_at DESC
  LIMIT 1;

  IF last_number IS NULL THEN
    RETURN 1;
  END IF;

  last_seq := (regexp_match(last_number, '-(\d+)$'))[1]::INTEGER;
  RETURN COALESCE(last_seq, 0) + 1;
END;
$$;

-- 8. RPC: Create quote with items transactionally
CREATE OR REPLACE FUNCTION create_quote_with_items(
  p_company_id UUID,
  p_lead_id UUID,
  p_customer_id UUID,
  p_design_id UUID,
  p_quote_number TEXT,
  p_created_by UUID,
  p_equipment_cost NUMERIC,
  p_vat_amount NUMERIC,
  p_total_price NUMERIC,
  p_payment_terms TEXT,
  p_validity_date DATE,
  p_terms_conditions TEXT,
  p_notes TEXT,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_quote_id UUID;
  v_item JSONB;
BEGIN
  INSERT INTO public.quotes (
    company_id, lead_id, customer_id, design_id, quote_number, status,
    equipment_cost, vat_amount, total_price,
    payment_terms, validity_date, terms_conditions, notes, created_by
  ) VALUES (
    p_company_id, p_lead_id, p_customer_id, p_design_id, p_quote_number, 'draft',
    p_equipment_cost, p_vat_amount, p_total_price,
    p_payment_terms, p_validity_date, p_terms_conditions, p_notes, p_created_by
  )
  RETURNING id INTO v_quote_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO public.quote_items (
      quote_id, description, category, quantity, unit_price, total
    ) VALUES (
      v_quote_id,
      v_item->>'description',
      v_item->>'category',
      (v_item->>'quantity')::INTEGER,
      (v_item->>'unit_price')::NUMERIC,
      (v_item->>'total')::NUMERIC
    );
  END LOOP;

  RETURN v_quote_id;
END;
$$;

-- 9. RPC: Create project from quote (atomic conversion)
CREATE OR REPLACE FUNCTION create_project_from_quote(
  p_quote_id UUID,
  p_company_id UUID,
  p_project_number TEXT,
  p_title TEXT,
  p_created_by UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_quote RECORD;
  v_project_id UUID;
  v_customer_id UUID;
  v_lead RECORD;
BEGIN
  SELECT * INTO v_quote
  FROM public.quotes
  WHERE id = p_quote_id AND company_id = p_company_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quote not found';
  END IF;

  IF v_quote.status != 'accepted' THEN
    RAISE EXCEPTION 'Only accepted quotes can be converted to projects';
  END IF;

  IF v_quote.project_id IS NOT NULL THEN
    RAISE EXCEPTION 'Quote already has a linked project';
  END IF;

  v_customer_id := v_quote.customer_id;

  IF v_customer_id IS NULL AND v_quote.lead_id IS NOT NULL THEN
    SELECT * INTO v_lead FROM public.leads WHERE id = v_quote.lead_id;
    IF FOUND AND v_lead.customer_id IS NOT NULL THEN
      v_customer_id := v_lead.customer_id;
    ELSIF FOUND THEN
      INSERT INTO public.customers (company_id, name, email, phone, address, notes, created_by)
      VALUES (
        p_company_id,
        v_lead.first_name || COALESCE(' ' || v_lead.last_name, ''),
        v_lead.email,
        v_lead.phone,
        v_lead.site_address,
        v_lead.notes,
        p_created_by
      )
      RETURNING id INTO v_customer_id;

      UPDATE public.leads SET customer_id = v_customer_id WHERE id = v_quote.lead_id;
    END IF;
  END IF;

  INSERT INTO public.projects (
    company_id, lead_id, customer_id, quote_id, design_id,
    project_number, title, status, notes, created_by
  ) VALUES (
    p_company_id, v_quote.lead_id, v_customer_id, p_quote_id, v_quote.design_id,
    p_project_number, p_title, 'approved', v_quote.notes, p_created_by
  )
  RETURNING id INTO v_project_id;

  UPDATE public.quotes
  SET project_id = v_project_id, updated_at = NOW()
  WHERE id = p_quote_id;

  INSERT INTO public.project_milestones (company_id, project_id, title, description)
  VALUES
    (p_company_id, v_project_id, 'Deposit / Approval', 'Customer deposit received and project approved'),
    (p_company_id, v_project_id, 'Engineering & Final Design', 'Final system design completed and approved'),
    (p_company_id, v_project_id, 'Procurement', 'Materials and equipment ordered'),
    (p_company_id, v_project_id, 'Installation', 'On-site installation in progress'),
    (p_company_id, v_project_id, 'Commissioning', 'System commissioned and tested'),
    (p_company_id, v_project_id, 'Handover', 'System handed over to customer');

  RETURN v_project_id;
END;
$$;
