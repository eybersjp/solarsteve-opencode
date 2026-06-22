import type { UserRole } from "@/types/database";

export type Permission =
  | "view_dashboard"
  | "manage_settings"
  | "manage_users"
  | "view_leads"
  | "create_leads"
  | "edit_leads"
  | "delete_leads"
  | "view_customers"
  | "create_customers"
  | "edit_customers"
  | "delete_customers"
  | "view_surveys"
  | "manage_surveys"
  | "view_designs"
  | "manage_designs"
  | "view_equipment"
  | "manage_equipment"
  | "view_quotes"
  | "create_quotes"
  | "edit_quotes"
  | "approve_quotes"
  | "delete_quotes"
  | "view_projects"
  | "manage_projects"
  | "view_tasks"
  | "manage_tasks"
  | "view_documents"
  | "manage_documents"
  | "view_support"
  | "manage_support"
  | "view_reports"
  | "export_reports"
  | "access_portal";

const rolePermissions: Record<UserRole, Permission[]> = {
  super_admin: [
    "view_dashboard", "manage_settings", "manage_users",
    "view_leads", "create_leads", "edit_leads", "delete_leads",
    "view_customers", "create_customers", "edit_customers", "delete_customers",
    "view_surveys", "manage_surveys",
    "view_designs", "manage_designs",
    "view_equipment", "manage_equipment",
    "view_quotes", "create_quotes", "edit_quotes", "approve_quotes", "delete_quotes",
    "view_projects", "manage_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support", "manage_support",
    "view_reports", "export_reports", "access_portal",
  ],
  company_admin: [
    "view_dashboard", "manage_settings", "manage_users",
    "view_leads", "create_leads", "edit_leads", "delete_leads",
    "view_customers", "create_customers", "edit_customers", "delete_customers",
    "view_surveys", "manage_surveys",
    "view_designs", "manage_designs",
    "view_equipment", "manage_equipment",
    "view_quotes", "create_quotes", "edit_quotes", "approve_quotes", "delete_quotes",
    "view_projects", "manage_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support", "manage_support",
    "view_reports", "export_reports", "access_portal",
  ],
  sales_rep: [
    "view_dashboard",
    "view_leads", "create_leads", "edit_leads",
    "view_customers", "create_customers", "edit_customers",
    "view_surveys", "manage_surveys",
    "view_designs",
    "view_equipment",
    "view_quotes", "create_quotes", "edit_quotes",
    "view_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support", "manage_support",
  ],
  project_manager: [
    "view_dashboard",
    "view_leads", "create_leads", "edit_leads",
    "view_customers", "create_customers", "edit_customers",
    "view_surveys", "manage_surveys",
    "view_designs", "manage_designs",
    "view_equipment",
    "view_quotes", "create_quotes", "edit_quotes",
    "view_projects", "manage_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support", "manage_support",
  ],
  engineer: [
    "view_dashboard",
    "view_leads", "edit_leads",
    "view_customers", "edit_customers",
    "view_surveys", "manage_surveys",
    "view_designs", "manage_designs",
    "view_equipment", "manage_equipment",
    "view_quotes",
    "view_projects", "manage_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support",
  ],
  installer: [
    "view_dashboard",
    "view_customers",
    "view_surveys",
    "view_designs",
    "view_equipment",
    "view_projects", "manage_projects",
    "view_tasks", "manage_tasks",
    "view_documents", "manage_documents",
    "view_support",
  ],
  customer: [
    "access_portal",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissions = rolePermissions[role];
  if (!permissions) return false;
  return permissions.includes(permission);
}

export function requirePermission(role: UserRole, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Forbidden: Role '${role}' lacks permission '${permission}'`);
  }
}

export function getRolePermissions(role: UserRole): Permission[] {
  return rolePermissions[role] ?? [];
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith("/portal") && role === "customer") return true;
  if (pathname.startsWith("/portal") && role !== "customer") return false;

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return hasPermission(role, "view_dashboard");
  }

  if (pathname === "/settings" || pathname.startsWith("/settings/")) {
    return hasPermission(role, "manage_settings");
  }
  if (pathname === "/reports" || pathname.startsWith("/reports/")) {
    return hasPermission(role, "view_reports");
  }
  if (pathname === "/equipment" || pathname.startsWith("/equipment/")) {
    return hasPermission(role, "view_equipment");
  }
  if (pathname === "/leads" || pathname.startsWith("/leads/")) {
    return hasPermission(role, "view_leads");
  }
  if (pathname === "/customers" || pathname.startsWith("/customers/")) {
    return hasPermission(role, "view_customers");
  }
  if (pathname === "/site-surveys" || pathname.startsWith("/site-surveys/")) {
    return hasPermission(role, "view_surveys");
  }
  if (pathname === "/designs" || pathname.startsWith("/designs/")) {
    return hasPermission(role, "view_designs");
  }
  if (pathname === "/quotes" || pathname.startsWith("/quotes/")) {
    return hasPermission(role, "view_quotes");
  }
  if (pathname === "/projects" || pathname.startsWith("/projects/")) {
    return hasPermission(role, "view_projects");
  }
  if (pathname === "/tasks" || pathname.startsWith("/tasks/")) {
    return hasPermission(role, "view_tasks");
  }
  if (pathname === "/documents" || pathname.startsWith("/documents/")) {
    return hasPermission(role, "view_documents");
  }
  if (pathname === "/support" || pathname.startsWith("/support/")) {
    return hasPermission(role, "view_support");
  }

  return true;
}

export const ADMIN_ROUTES = ["/settings", "/reports"];
export const INTERNAL_ROUTES = [
  "/dashboard", "/leads", "/customers", "/site-surveys", "/designs",
  "/quotes", "/projects", "/tasks", "/documents", "/support", "/equipment",
  "/reports", "/settings",
];
export const PORTAL_ROUTES = ["/portal"];

export function getAllowedNavItems(role: UserRole): Array<{ label: string; href: string; icon: string }> {
  const allNavItems = [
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

  return allNavItems.filter((item) => canAccessRoute(role, item.href));
}

export function isInternalRole(role: UserRole): boolean {
  return role !== "customer";
}

export function isPortalRole(role: UserRole): boolean {
  return role === "customer";
}
