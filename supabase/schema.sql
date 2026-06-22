-- Solar Steve Database Schema
-- Run this in Supabase SQL Editor

-- ENUM types
CREATE TYPE user_role AS ENUM ('super_admin','company_admin','sales_rep','project_manager','engineer','installer','customer');
CREATE TYPE lead_status AS ENUM ('new_lead','contacted','qualified','site_visit_booked','quote_in_progress','quote_sent','negotiation','won','lost');
CREATE TYPE lead_source AS ENUM ('website','referral','facebook','google_ads','whatsapp','walk_in','existing_customer','partner_epc','other');
CREATE TYPE customer_type AS ENUM ('residential','commercial','industrial','agricultural','body_corporate','school','retail','warehouse','factory');
CREATE TYPE system_type AS ENUM ('backup','hybrid','grid_tied','off_grid');
CREATE TYPE quote_status AS ENUM ('draft','sent','viewed','accepted','rejected','expired');
CREATE TYPE project_status AS ENUM ('approved','deposit_paid','design_finalised','materials_ordered','installation_scheduled','installation_in_progress','installation_complete','commissioning_in_progress','commissioned','handover_complete','closed');
CREATE TYPE task_status AS ENUM ('todo','in_progress','waiting','done','blocked');
CREATE TYPE task_priority AS ENUM ('low','medium','high','critical');
CREATE TYPE ticket_status AS ENUM ('new','assigned','in_progress','waiting_customer','waiting_parts','resolved','closed');
CREATE TYPE ticket_category AS ENUM ('inverter_fault','battery_fault','solar_production','monitoring','breaker_tripping','no_backup','low_savings','communication','customer_training','other');
CREATE TYPE document_type AS ENUM ('quote_doc','proposal','site_survey','sld','invoice','proof_of_payment','compliance_certificate','commissioning_report','warranty','datasheet','manual','signed_acceptance','photos','other');
CREATE TYPE equipment_category AS ENUM ('inverter','battery','solar_panel','mounting','protection','cable','combiner_box','monitoring','accessory');

-- Companies table
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users table (extends auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company members (user-company relationship with role)
CREATE TABLE company_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'sales_rep',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(company_id, user_id)
);

-- Customers
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  name TEXT NOT NULL,
  company_name TEXT,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  address TEXT,
  customer_type customer_type DEFAULT 'residential',
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  customer_id UUID REFERENCES customers(id),
  assigned_to UUID REFERENCES users(id),
  first_name TEXT NOT NULL,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  site_address TEXT,
  source lead_source DEFAULT 'website',
  status lead_status DEFAULT 'new_lead',
  electricity_usage_kwh NUMERIC,
  monthly_electricity_spend NUMERIC,
  property_type TEXT,
  solar_interest TEXT,
  notes TEXT,
  follow_up_date DATE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Site surveys
CREATE TABLE site_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  lead_id UUID REFERENCES leads(id),
  customer_id UUID REFERENCES customers(id),
  project_id UUID,
  site_address TEXT NOT NULL,
  gps_lat NUMERIC,
  gps_lng NUMERIC,
  roof_type TEXT,
  roof_condition TEXT,
  roof_orientation TEXT,
  available_roof_space NUMERIC,
  shading_notes TEXT,
  db_board_condition TEXT,
  main_breaker_size TEXT,
  phase_type TEXT DEFAULT 'single_phase',
  existing_inverter TEXT,
  existing_battery TEXT,
  existing_panels TEXT,
  generator_present BOOLEAN DEFAULT FALSE,
  avg_monthly_usage_kwh NUMERIC,
  backup_requirements TEXT,
  critical_loads TEXT,
  geysers BOOLEAN DEFAULT FALSE,
  underfloor_heating BOOLEAN DEFAULT FALSE,
  pool_pump BOOLEAN DEFAULT FALSE,
  air_conditioners BOOLEAN DEFAULT FALSE,
  special_loads TEXT,
  technician_notes TEXT,
  completed_by UUID REFERENCES users(id),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- System designs
CREATE TABLE system_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  lead_id UUID REFERENCES leads(id),
  project_id UUID,
  customer_id UUID REFERENCES customers(id),
  system_type system_type NOT NULL,
  inverter_brand TEXT,
  inverter_model TEXT,
  inverter_size_kw NUMERIC,
  num_inverters INT DEFAULT 1,
  battery_brand TEXT,
  battery_model TEXT,
  battery_capacity_kwh NUMERIC,
  num_batteries INT DEFAULT 0,
  panel_brand TEXT,
  panel_wattage INT,
  num_panels INT,
  total_pv_kwp NUMERIC,
  mounting_type TEXT,
  est_daily_production NUMERIC,
  est_monthly_production NUMERIC,
  est_savings NUMERIC,
  backup_load_notes TEXT,
  technical_notes TEXT,
  designed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quotes
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  lead_id UUID REFERENCES leads(id),
  customer_id UUID REFERENCES customers(id),
  design_id UUID REFERENCES system_designs(id),
  project_id UUID,
  quote_number TEXT NOT NULL,
  status quote_status DEFAULT 'draft',
  equipment_cost NUMERIC DEFAULT 0,
  labour_cost NUMERIC DEFAULT 0,
  materials_cost NUMERIC DEFAULT 0,
  compliance_cost NUMERIC DEFAULT 0,
  optional_extras NUMERIC DEFAULT 0,
  discount NUMERIC DEFAULT 0,
  vat_amount NUMERIC DEFAULT 0,
  total_price NUMERIC DEFAULT 0,
  payment_terms TEXT,
  validity_date DATE,
  terms_conditions TEXT,
  notes TEXT,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quote items
CREATE TABLE quote_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  category TEXT,
  quantity INT DEFAULT 1,
  unit_price NUMERIC DEFAULT 0,
  total NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  lead_id UUID REFERENCES leads(id),
  customer_id UUID REFERENCES customers(id),
  quote_id UUID REFERENCES quotes(id),
  design_id UUID REFERENCES system_designs(id),
  project_number TEXT NOT NULL,
  title TEXT NOT NULL,
  status project_status DEFAULT 'approved',
  project_manager_id UUID REFERENCES users(id),
  assigned_installers UUID[],
  site_address TEXT,
  installation_date DATE,
  commissioning_date DATE,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project tasks
CREATE TABLE project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES users(id),
  due_date DATE,
  priority task_priority DEFAULT 'medium',
  status task_status DEFAULT 'todo',
  checklist JSONB DEFAULT '[]',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project milestones
CREATE TABLE project_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  customer_id UUID REFERENCES customers(id),
  lead_id UUID REFERENCES leads(id),
  quote_id UUID REFERENCES quotes(id),
  project_id UUID REFERENCES projects(id),
  document_type document_type NOT NULL,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INT,
  mime_type TEXT,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Support tickets
CREATE TABLE support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  customer_id UUID REFERENCES customers(id),
  project_id UUID REFERENCES projects(id),
  ticket_number TEXT NOT NULL,
  issue_category ticket_category NOT NULL,
  priority task_priority DEFAULT 'medium',
  description TEXT NOT NULL,
  assigned_to UUID REFERENCES users(id),
  status ticket_status DEFAULT 'new',
  resolution TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

-- Equipment database
CREATE TABLE equipment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  category equipment_category NOT NULL,
  size_rating TEXT,
  cost_price NUMERIC,
  selling_price NUMERIC,
  supplier TEXT,
  datasheet_url TEXT,
  warranty_period TEXT,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity logs
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  company_id UUID NOT NULL REFERENCES companies(id),
  title TEXT NOT NULL,
  message TEXT,
  type TEXT,
  entity_type TEXT,
  entity_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_company_members_company ON company_members(company_id);
CREATE INDEX idx_company_members_user ON company_members(user_id);
CREATE INDEX idx_customers_company ON customers(company_id);
CREATE INDEX idx_leads_company ON leads(company_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_assigned ON leads(assigned_to);
CREATE INDEX idx_leads_customer ON leads(customer_id);
CREATE INDEX idx_site_surveys_company ON site_surveys(company_id);
CREATE INDEX idx_site_surveys_lead ON site_surveys(lead_id);
CREATE INDEX idx_system_designs_company ON system_designs(company_id);
CREATE INDEX idx_system_designs_lead ON system_designs(lead_id);
CREATE INDEX idx_quotes_company ON quotes(company_id);
CREATE INDEX idx_quotes_lead ON quotes(lead_id);
CREATE INDEX idx_quotes_customer ON quotes(customer_id);
CREATE INDEX idx_quote_items_quote ON quote_items(quote_id);
CREATE INDEX idx_projects_company ON projects(company_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_customer ON projects(customer_id);
CREATE INDEX idx_project_tasks_company ON project_tasks(company_id);
CREATE INDEX idx_project_tasks_project ON project_tasks(project_id);
CREATE INDEX idx_project_tasks_assigned ON project_tasks(assigned_to);
CREATE INDEX idx_project_milestones_project ON project_milestones(project_id);
CREATE INDEX idx_documents_company ON documents(company_id);
CREATE INDEX idx_documents_project ON documents(project_id);
CREATE INDEX idx_documents_customer ON documents(customer_id);
CREATE INDEX idx_support_tickets_company ON support_tickets(company_id);
CREATE INDEX idx_support_tickets_customer ON support_tickets(customer_id);
CREATE INDEX idx_support_tickets_assigned ON support_tickets(assigned_to);
CREATE INDEX idx_equipment_company ON equipment(company_id);
CREATE INDEX idx_activity_logs_company ON activity_logs(company_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_company ON notifications(company_id);

-- Enable Row Level Security
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: get user's company IDs
CREATE OR REPLACE FUNCTION user_company_ids()
RETURNS SETOF UUID
LANGUAGE SQL STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT company_id FROM public.company_members WHERE user_id = (SELECT auth.uid())
  UNION
  SELECT id FROM public.companies WHERE id IN (
    SELECT company_id FROM public.company_members WHERE user_id = (SELECT auth.uid()) AND role IN ('company_admin','super_admin')
  )
$$;

-- RLS Policies for all tenant-scoped tables
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'customers','leads','site_surveys','system_designs','quotes',
    'projects','project_tasks','project_milestones','documents',
    'support_tickets','equipment','activity_logs','notifications'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('
      CREATE POLICY "tenant_isolation_select_%s" ON %I
        FOR SELECT USING (company_id IN (SELECT user_company_ids()));
    ', tbl, tbl);
    EXECUTE format('
      CREATE POLICY "tenant_isolation_insert_%s" ON %I
        FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));
    ', tbl, tbl);
    EXECUTE format('
      CREATE POLICY "tenant_isolation_update_%s" ON %I
        FOR UPDATE USING (company_id IN (SELECT user_company_ids()));
    ', tbl, tbl);
    EXECUTE format('
      CREATE POLICY "tenant_isolation_delete_%s" ON %I
        FOR DELETE USING (company_id IN (SELECT user_company_ids()));
    ', tbl, tbl);
  END LOOP;
END $$;

-- Quote items: access through parent quote's company
CREATE POLICY "tenant_isolation_select_quote_items" ON quote_items
  FOR SELECT USING (
    quote_id IN (SELECT id FROM quotes WHERE company_id IN (SELECT user_company_ids()))
  );
CREATE POLICY "tenant_isolation_insert_quote_items" ON quote_items
  FOR INSERT WITH CHECK (
    quote_id IN (SELECT id FROM quotes WHERE company_id IN (SELECT user_company_ids()))
  );
CREATE POLICY "tenant_isolation_update_quote_items" ON quote_items
  FOR UPDATE USING (
    quote_id IN (SELECT id FROM quotes WHERE company_id IN (SELECT user_company_ids()))
  );
CREATE POLICY "tenant_isolation_delete_quote_items" ON quote_items
  FOR DELETE USING (
    quote_id IN (SELECT id FROM quotes WHERE company_id IN (SELECT user_company_ids()))
  );

-- Companies: members can read their own company, admins can create
CREATE POLICY "company_access_select" ON companies
  FOR SELECT USING (id IN (SELECT user_company_ids()));
CREATE POLICY "company_insert_own" ON companies
  FOR INSERT WITH CHECK (true);

-- Users: can read members of their companies, can update own profile
CREATE POLICY "users_company_access" ON users
  FOR SELECT USING (
    id IN (SELECT user_id FROM company_members WHERE company_id IN (SELECT user_company_ids()))
    OR id = (SELECT auth.uid())
  );
CREATE POLICY "users_insert_own" ON users
  FOR INSERT WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (id = (SELECT auth.uid()));

-- Company members: can read members of their companies
CREATE POLICY "members_company_access" ON company_members
  FOR SELECT USING (company_id IN (SELECT user_company_ids()));
CREATE POLICY "members_insert_own" ON company_members
  FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));
CREATE POLICY "members_update_own" ON company_members
  FOR UPDATE USING (company_id IN (SELECT user_company_ids()));

-- Notifications: users see their own
CREATE POLICY "user_notifications_select" ON notifications
  FOR SELECT USING (user_id = (SELECT auth.uid()));
CREATE POLICY "user_notifications_insert" ON notifications
  FOR INSERT WITH CHECK (company_id IN (SELECT user_company_ids()));
CREATE POLICY "user_notifications_update" ON notifications
  FOR UPDATE USING (user_id = (SELECT auth.uid()));
