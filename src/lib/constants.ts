import type {
  UserRole,
  LeadStatus,
  LeadSource,
  CustomerType,
  SystemType,
  QuoteStatus,
  ProjectStatus,
  TaskStatus,
  TaskPriority,
  TicketStatus,
  TicketCategory,
  DocumentType,
  EquipmentCategory,
} from "@/types/database";

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: "super_admin", label: "Super Admin" },
  { value: "company_admin", label: "Company Admin" },
  { value: "sales_rep", label: "Sales Representative" },
  { value: "project_manager", label: "Project Manager" },
  { value: "engineer", label: "Engineer" },
  { value: "installer", label: "Installer / Technician" },
  { value: "customer", label: "Customer" },
];

export const LEAD_STATUSES: { value: LeadStatus; label: string; color: string }[] = [
  { value: "new_lead", label: "New Lead", color: "bg-blue-100 text-blue-800" },
  { value: "contacted", label: "Contacted", color: "bg-purple-100 text-purple-800" },
  { value: "qualified", label: "Qualified", color: "bg-indigo-100 text-indigo-800" },
  { value: "site_visit_booked", label: "Site Visit Booked", color: "bg-cyan-100 text-cyan-800" },
  { value: "quote_in_progress", label: "Quote In Progress", color: "bg-yellow-100 text-yellow-800" },
  { value: "quote_sent", label: "Quote Sent", color: "bg-orange-100 text-orange-800" },
  { value: "negotiation", label: "Negotiation", color: "bg-amber-100 text-amber-800" },
  { value: "won", label: "Won", color: "bg-green-100 text-green-800" },
  { value: "lost", label: "Lost", color: "bg-red-100 text-red-800" },
];

export const LEAD_SOURCES: { value: LeadSource; label: string }[] = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "facebook", label: "Facebook" },
  { value: "google_ads", label: "Google Ads" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "walk_in", label: "Walk-in" },
  { value: "existing_customer", label: "Existing Customer" },
  { value: "partner_epc", label: "Partner / EPC" },
  { value: "other", label: "Other" },
];

export const CUSTOMER_TYPES: { value: CustomerType; label: string }[] = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "agricultural", label: "Agricultural" },
  { value: "body_corporate", label: "Body Corporate" },
  { value: "school", label: "School" },
  { value: "retail", label: "Retail" },
  { value: "warehouse", label: "Warehouse" },
  { value: "factory", label: "Factory" },
];

export const SYSTEM_TYPES: { value: SystemType; label: string }[] = [
  { value: "backup", label: "Backup System" },
  { value: "hybrid", label: "Hybrid System" },
  { value: "grid_tied", label: "Grid-Tied System" },
  { value: "off_grid", label: "Off-Grid System" },
];

export const QUOTE_STATUSES: { value: QuoteStatus; label: string; color: string }[] = [
  { value: "draft", label: "Draft", color: "bg-gray-100 text-gray-800" },
  { value: "sent", label: "Sent", color: "bg-blue-100 text-blue-800" },
  { value: "viewed", label: "Viewed", color: "bg-purple-100 text-purple-800" },
  { value: "accepted", label: "Accepted", color: "bg-green-100 text-green-800" },
  { value: "rejected", label: "Rejected", color: "bg-red-100 text-red-800" },
  { value: "expired", label: "Expired", color: "bg-orange-100 text-orange-800" },
];

export const PROJECT_STATUSES: { value: ProjectStatus; label: string; color: string }[] = [
  { value: "approved", label: "Approved", color: "bg-blue-100 text-blue-800" },
  { value: "deposit_paid", label: "Deposit Paid", color: "bg-indigo-100 text-indigo-800" },
  { value: "design_finalised", label: "Design Finalised", color: "bg-purple-100 text-purple-800" },
  { value: "materials_ordered", label: "Materials Ordered", color: "bg-cyan-100 text-cyan-800" },
  { value: "installation_scheduled", label: "Installation Scheduled", color: "bg-yellow-100 text-yellow-800" },
  { value: "installation_in_progress", label: "Installation In Progress", color: "bg-orange-100 text-orange-800" },
  { value: "installation_complete", label: "Installation Complete", color: "bg-amber-100 text-amber-800" },
  { value: "commissioning_in_progress", label: "Commissioning In Progress", color: "bg-teal-100 text-teal-800" },
  { value: "commissioned", label: "Commissioned", color: "bg-green-100 text-green-800" },
  { value: "handover_complete", label: "Handover Complete", color: "bg-emerald-100 text-emerald-800" },
  { value: "closed", label: "Closed", color: "bg-gray-100 text-gray-800" },
  { value: "on_hold", label: "On Hold", color: "bg-yellow-100 text-yellow-800" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-800" },
];

export const TASK_STATUSES: { value: TaskStatus; label: string; color: string }[] = [
  { value: "todo", label: "To Do", color: "bg-gray-100 text-gray-800" },
  { value: "in_progress", label: "In Progress", color: "bg-blue-100 text-blue-800" },
  { value: "waiting", label: "Waiting", color: "bg-yellow-100 text-yellow-800" },
  { value: "blocked", label: "Blocked", color: "bg-red-100 text-red-800" },
  { value: "done", label: "Done", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "Cancelled", color: "bg-gray-100 text-gray-800" },
];

export const TASK_PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "bg-gray-100 text-gray-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
  { value: "critical", label: "Critical", color: "bg-red-100 text-red-800" },
];

export const TICKET_STATUSES: { value: TicketStatus; label: string; color: string }[] = [
  { value: "new", label: "New", color: "bg-blue-100 text-blue-800" },
  { value: "assigned", label: "Assigned", color: "bg-purple-100 text-purple-800" },
  { value: "in_progress", label: "In Progress", color: "bg-yellow-100 text-yellow-800" },
  { value: "waiting_customer", label: "Waiting for Customer", color: "bg-orange-100 text-orange-800" },
  { value: "waiting_parts", label: "Waiting for Parts", color: "bg-amber-100 text-amber-800" },
  { value: "resolved", label: "Resolved", color: "bg-green-100 text-green-800" },
  { value: "closed", label: "Closed", color: "bg-gray-100 text-gray-800" },
];

export const TICKET_CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: "inverter_fault", label: "Inverter Fault" },
  { value: "battery_fault", label: "Battery Fault" },
  { value: "solar_production", label: "Solar Production Issue" },
  { value: "monitoring", label: "Monitoring Issue" },
  { value: "breaker_tripping", label: "Breaker Tripping" },
  { value: "no_backup", label: "No Backup Power" },
  { value: "low_savings", label: "Low Savings" },
  { value: "communication", label: "Communication Issue" },
  { value: "customer_training", label: "Customer Training" },
  { value: "other", label: "Other" },
];

export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: "quote_doc", label: "Quote" },
  { value: "proposal", label: "Proposal" },
  { value: "site_survey", label: "Site Survey" },
  { value: "sld", label: "Single Line Diagram" },
  { value: "invoice", label: "Invoice" },
  { value: "proof_of_payment", label: "Proof of Payment" },
  { value: "compliance_certificate", label: "Compliance Certificate" },
  { value: "commissioning_report", label: "Commissioning Report" },
  { value: "warranty", label: "Warranty Document" },
  { value: "datasheet", label: "Datasheet" },
  { value: "manual", label: "Manual" },
  { value: "signed_acceptance", label: "Customer Signed Acceptance" },
  { value: "photos", label: "Photos" },
  { value: "other", label: "Other" },
];

export const EQUIPMENT_CATEGORIES: { value: EquipmentCategory; label: string }[] = [
  { value: "inverter", label: "Inverters" },
  { value: "battery", label: "Batteries" },
  { value: "solar_panel", label: "Solar Panels" },
  { value: "mounting", label: "Mounting" },
  { value: "protection", label: "Protection Devices" },
  { value: "cable", label: "Cables" },
  { value: "combiner_box", label: "Combiner Boxes" },
  { value: "monitoring", label: "Monitoring Devices" },
  { value: "accessory", label: "Accessories" },
];

export const NAVIGATION_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Leads", href: "/leads", icon: "Users" },
  { label: "Customers", href: "/customers", icon: "Contact" },
  { label: "Site Surveys", href: "/site-surveys", icon: "MapPin" },
  { label: "Designs", href: "/designs", icon: "Sun" },
  { label: "Quotes", href: "/quotes", icon: "FileText" },
  { label: "Projects", href: "/projects", icon: "FolderOpen" },
  { label: "Tasks", href: "/tasks", icon: "CheckSquare" },
  { label: "Documents", href: "/documents", icon: "Paperclip" },
  { label: "Support", href: "/support", icon: "Headphones" },
  { label: "Equipment", href: "/equipment", icon: "Package" },
  { label: "Reports", href: "/reports", icon: "BarChart3" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];

export const PORTAL_NAV_ITEMS = [
  { label: "Dashboard", href: "/portal", icon: "LayoutDashboard" },
  { label: "Projects", href: "/portal/projects", icon: "FolderOpen" },
  { label: "Quotes", href: "/portal/quotes", icon: "FileText" },
  { label: "Documents", href: "/portal/documents", icon: "Paperclip" },
  { label: "Support", href: "/portal/support", icon: "Headphones" },
  { label: "Contact", href: "/portal/contact", icon: "Phone" },
];

export const SOUTH_AFRICAN_TARIFF = 2.50;
export const DEFAULT_SUN_HOURS = 5.5;
export const DEFAULT_SYSTEM_EFFICIENCY = 0.80;
