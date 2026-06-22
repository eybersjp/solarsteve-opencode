export type UserRole =
  | "super_admin"
  | "company_admin"
  | "sales_rep"
  | "project_manager"
  | "engineer"
  | "installer"
  | "customer";

export type LeadStatus =
  | "new_lead"
  | "contacted"
  | "qualified"
  | "site_visit_booked"
  | "quote_in_progress"
  | "quote_sent"
  | "negotiation"
  | "won"
  | "lost";

export type LeadSource =
  | "website"
  | "referral"
  | "facebook"
  | "google_ads"
  | "whatsapp"
  | "walk_in"
  | "existing_customer"
  | "partner_epc"
  | "other";

export type CustomerType =
  | "residential"
  | "commercial"
  | "industrial"
  | "agricultural"
  | "body_corporate"
  | "school"
  | "retail"
  | "warehouse"
  | "factory";

export type SystemType = "backup" | "hybrid" | "grid_tied" | "off_grid";

export type QuoteStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "accepted"
  | "rejected"
  | "expired";

export type ProjectStatus =
  | "approved"
  | "deposit_paid"
  | "design_finalised"
  | "materials_ordered"
  | "installation_scheduled"
  | "installation_in_progress"
  | "installation_complete"
  | "commissioning_in_progress"
  | "commissioned"
  | "handover_complete"
  | "closed"
  | "on_hold"
  | "cancelled";

export type TaskStatus = "todo" | "in_progress" | "waiting" | "done" | "blocked" | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "critical";

export type TicketStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "waiting_customer"
  | "waiting_parts"
  | "resolved"
  | "closed";

export type TicketCategory =
  | "inverter_fault"
  | "battery_fault"
  | "solar_production"
  | "monitoring"
  | "breaker_tripping"
  | "no_backup"
  | "low_savings"
  | "communication"
  | "customer_training"
  | "other";

export type DocumentType =
  | "quote_doc"
  | "proposal"
  | "site_survey"
  | "sld"
  | "invoice"
  | "proof_of_payment"
  | "compliance_certificate"
  | "commissioning_report"
  | "warranty"
  | "datasheet"
  | "manual"
  | "signed_acceptance"
  | "photos"
  | "other";

export type EquipmentCategory =
  | "inverter"
  | "battery"
  | "solar_panel"
  | "mounting"
  | "protection"
  | "cable"
  | "combiner_box"
  | "monitoring"
  | "accessory";

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CompanyMember {
  id: string;
  company_id: string;
  user_id: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Customer {
  id: string;
  company_id: string;
  name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  customer_type: CustomerType;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  company_id: string;
  customer_id: string | null;
  assigned_to: string | null;
  first_name: string;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  site_address: string | null;
  source: LeadSource;
  status: LeadStatus;
  electricity_usage_kwh: number | null;
  monthly_electricity_spend: number | null;
  property_type: string | null;
  solar_interest: string | null;
  notes: string | null;
  follow_up_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSurvey {
  id: string;
  company_id: string;
  lead_id: string | null;
  customer_id: string | null;
  project_id: string | null;
  site_address: string;
  gps_lat: number | null;
  gps_lng: number | null;
  roof_type: string | null;
  roof_condition: string | null;
  roof_orientation: string | null;
  available_roof_space: number | null;
  shading_notes: string | null;
  db_board_condition: string | null;
  main_breaker_size: string | null;
  phase_type: string;
  existing_inverter: string | null;
  existing_battery: string | null;
  existing_panels: string | null;
  generator_present: boolean;
  avg_monthly_usage_kwh: number | null;
  backup_requirements: string | null;
  critical_loads: string | null;
  geysers: boolean;
  underfloor_heating: boolean;
  pool_pump: boolean;
  air_conditioners: boolean;
  special_loads: string | null;
  technician_notes: string | null;
  completed_by: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SystemDesign {
  id: string;
  company_id: string;
  lead_id: string | null;
  project_id: string | null;
  customer_id: string | null;
  system_type: SystemType;
  inverter_brand: string | null;
  inverter_model: string | null;
  inverter_size_kw: number | null;
  num_inverters: number;
  battery_brand: string | null;
  battery_model: string | null;
  battery_capacity_kwh: number | null;
  num_batteries: number;
  panel_brand: string | null;
  panel_wattage: number | null;
  num_panels: number | null;
  total_pv_kwp: number | null;
  mounting_type: string | null;
  est_daily_production: number | null;
  est_monthly_production: number | null;
  est_savings: number | null;
  backup_load_notes: string | null;
  technical_notes: string | null;
  designed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  company_id: string;
  lead_id: string | null;
  customer_id: string | null;
  design_id: string | null;
  project_id: string | null;
  quote_number: string;
  status: QuoteStatus;
  equipment_cost: number;
  labour_cost: number;
  materials_cost: number;
  compliance_cost: number;
  optional_extras: number;
  discount: number;
  vat_amount: number;
  total_price: number;
  payment_terms: string | null;
  validity_date: string | null;
  terms_conditions: string | null;
  notes: string | null;
  sent_at: string | null;
  viewed_at: string | null;
  accepted_at: string | null;
  rejected_at: string | null;
  expired_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  description: string;
  category: string | null;
  quantity: number;
  unit_price: number;
  total: number;
  created_at: string;
}

export interface Project {
  id: string;
  company_id: string;
  lead_id: string | null;
  customer_id: string | null;
  quote_id: string | null;
  design_id: string | null;
  project_number: string;
  title: string;
  status: ProjectStatus;
  project_manager_id: string | null;
  assigned_installers: string[];
  site_address: string | null;
  installation_date: string | null;
  commissioning_date: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectTask {
  id: string;
  company_id: string;
  project_id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  due_date: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  checklist: ChecklistItem[];
  completed_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completed_at?: string | null;
  completed_by?: string | null;
}

export interface ProjectMilestone {
  id: string;
  company_id: string;
  project_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  completed_at: string | null;
  is_completed: boolean;
  created_at: string;
}

export interface Document {
  id: string;
  company_id: string;
  customer_id: string | null;
  lead_id: string | null;
  quote_id: string | null;
  project_id: string | null;
  document_type: DocumentType;
  title: string;
  file_url: string;
  file_size: number | null;
  size_bytes: number | null;
  mime_type: string | null;
  storage_bucket: string | null;
  storage_path: string | null;
  original_filename: string | null;
  description: string | null;
  is_customer_visible: boolean;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface CustomerUser {
  id: string;
  customer_id: string;
  user_id: string;
  company_id: string;
  is_active: boolean;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  company_id: string;
  customer_id: string | null;
  project_id: string | null;
  ticket_number: string;
  subject: string | null;
  issue_category: TicketCategory;
  priority: TaskPriority;
  description: string;
  assigned_to: string | null;
  status: TicketStatus;
  source: string;
  resolution: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
}

export interface Equipment {
  id: string;
  company_id: string;
  brand: string;
  model: string;
  category: EquipmentCategory;
  size_rating: string | null;
  cost_price: number | null;
  selling_price: number | null;
  supplier: string | null;
  datasheet_url: string | null;
  warranty_period: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  company_id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  company_id: string;
  title: string;
  message: string | null;
  type: string | null;
  entity_type: string | null;
  entity_id: string | null;
  is_read: boolean;
  created_at: string;
}
