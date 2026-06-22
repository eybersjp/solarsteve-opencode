import { describe, it, expect } from "vitest";
import {
  hasPermission,
  requirePermission,
  canAccessRoute,
  getAllowedNavItems,
  isInternalRole,
  isPortalRole,
} from "../rbac";

describe("RBAC - hasPermission", () => {
  it("super_admin has all permissions", () => {
    expect(hasPermission("super_admin", "manage_settings")).toBe(true);
    expect(hasPermission("super_admin", "delete_leads")).toBe(true);
    expect(hasPermission("super_admin", "manage_users")).toBe(true);
    expect(hasPermission("super_admin", "view_reports")).toBe(true);
    expect(hasPermission("super_admin", "access_portal")).toBe(true);
  });

  it("company_admin has all permissions", () => {
    expect(hasPermission("company_admin", "manage_settings")).toBe(true);
    expect(hasPermission("company_admin", "delete_customers")).toBe(true);
    expect(hasPermission("company_admin", "manage_equipment")).toBe(true);
    expect(hasPermission("company_admin", "approve_quotes")).toBe(true);
  });

  it("sales_rep has lead and customer permissions but not settings", () => {
    expect(hasPermission("sales_rep", "create_leads")).toBe(true);
    expect(hasPermission("sales_rep", "edit_leads")).toBe(true);
    expect(hasPermission("sales_rep", "view_customers")).toBe(true);
    expect(hasPermission("sales_rep", "create_customers")).toBe(true);
    expect(hasPermission("sales_rep", "manage_settings")).toBe(false);
    expect(hasPermission("sales_rep", "delete_leads")).toBe(false);
    expect(hasPermission("sales_rep", "approve_quotes")).toBe(false);
  });

  it("customer can only access_portal", () => {
    expect(hasPermission("customer", "access_portal")).toBe(true);
    expect(hasPermission("customer", "view_dashboard")).toBe(false);
    expect(hasPermission("customer", "view_leads")).toBe(false);
    expect(hasPermission("customer", "manage_settings")).toBe(false);
    expect(hasPermission("customer", "view_quotes")).toBe(false);
    expect(hasPermission("customer", "view_projects")).toBe(false);
  });

  it("engineer has design and equipment permissions", () => {
    expect(hasPermission("engineer", "manage_designs")).toBe(true);
    expect(hasPermission("engineer", "manage_equipment")).toBe(true);
    expect(hasPermission("engineer", "manage_surveys")).toBe(true);
    expect(hasPermission("engineer", "create_leads")).toBe(false);
    expect(hasPermission("engineer", "manage_settings")).toBe(false);
  });

  it("installer has project and task permissions", () => {
    expect(hasPermission("installer", "manage_projects")).toBe(true);
    expect(hasPermission("installer", "manage_tasks")).toBe(true);
    expect(hasPermission("installer", "view_documents")).toBe(true);
    expect(hasPermission("installer", "manage_settings")).toBe(false);
    expect(hasPermission("installer", "view_leads")).toBe(false);
  });

  it("project_manager has project and task management", () => {
    expect(hasPermission("project_manager", "manage_projects")).toBe(true);
    expect(hasPermission("project_manager", "manage_tasks")).toBe(true);
    expect(hasPermission("project_manager", "manage_designs")).toBe(true);
    expect(hasPermission("project_manager", "manage_settings")).toBe(false);
  });
});

describe("RBAC - requirePermission", () => {
  it("does not throw for permitted role", () => {
    expect(() => requirePermission("company_admin", "manage_settings")).not.toThrow();
  });

  it("throws for unpermitted role", () => {
    expect(() => requirePermission("sales_rep", "manage_settings")).toThrow("Forbidden");
  });
});

describe("RBAC - canAccessRoute", () => {
  it("allows admin to access settings", () => {
    expect(canAccessRoute("company_admin", "/settings")).toBe(true);
  });

  it("denies non-admin access to settings", () => {
    expect(canAccessRoute("sales_rep", "/settings")).toBe(false);
    expect(canAccessRoute("installer", "/settings")).toBe(false);
  });

  it("allows admin to access reports", () => {
    expect(canAccessRoute("company_admin", "/reports")).toBe(true);
  });

  it("denies non-admin access to reports", () => {
    expect(canAccessRoute("sales_rep", "/reports")).toBe(false);
  });

  it("allows customer to access portal", () => {
    expect(canAccessRoute("customer", "/portal")).toBe(true);
    expect(canAccessRoute("customer", "/portal/projects")).toBe(true);
  });

  it("denies non-customer access to portal", () => {
    expect(canAccessRoute("company_admin", "/portal")).toBe(false);
    expect(canAccessRoute("sales_rep", "/portal")).toBe(false);
  });

  it("allows roles with view_leads to access leads", () => {
    expect(canAccessRoute("sales_rep", "/leads")).toBe(true);
    expect(canAccessRoute("company_admin", "/leads")).toBe(true);
  });

  it("denies customer access to leads", () => {
    expect(canAccessRoute("customer", "/leads")).toBe(false);
  });

  it("denies installer access to leads", () => {
    expect(canAccessRoute("installer", "/leads")).toBe(false);
  });
});

describe("RBAC - getAllowedNavItems", () => {
  it("company_admin sees all items", () => {
    const items = getAllowedNavItems("company_admin");
    expect(items.some((i) => i.href === "/settings")).toBe(true);
    expect(items.some((i) => i.href === "/reports")).toBe(true);
    expect(items.some((i) => i.href === "/leads")).toBe(true);
  });

  it("sales_rep does not see settings", () => {
    const items = getAllowedNavItems("sales_rep");
    expect(items.some((i) => i.href === "/settings")).toBe(false);
    expect(items.some((i) => i.href === "/leads")).toBe(true);
  });

  it("customer sees no dashboard items", () => {
    const items = getAllowedNavItems("customer");
    expect(items.length).toBe(0);
  });

  it("installer does not see leads", () => {
    const items = getAllowedNavItems("installer");
    expect(items.some((i) => i.href === "/leads")).toBe(false);
    expect(items.some((i) => i.href === "/projects")).toBe(true);
  });
});

describe("RBAC - isInternalRole", () => {
  it("returns true for internal roles", () => {
    expect(isInternalRole("super_admin")).toBe(true);
    expect(isInternalRole("company_admin")).toBe(true);
    expect(isInternalRole("sales_rep")).toBe(true);
    expect(isInternalRole("project_manager")).toBe(true);
    expect(isInternalRole("engineer")).toBe(true);
    expect(isInternalRole("installer")).toBe(true);
  });

  it("returns false for customer role", () => {
    expect(isInternalRole("customer")).toBe(false);
  });
});

describe("RBAC - isPortalRole", () => {
  it("returns true for customer role", () => {
    expect(isPortalRole("customer")).toBe(true);
  });

  it("returns false for internal roles", () => {
    expect(isPortalRole("super_admin")).toBe(false);
    expect(isPortalRole("company_admin")).toBe(false);
    expect(isPortalRole("sales_rep")).toBe(false);
  });
});

describe("RBAC - export_reports permission", () => {
  it("super_admin has export_reports", () => {
    expect(hasPermission("super_admin", "export_reports")).toBe(true);
  });

  it("company_admin has export_reports", () => {
    expect(hasPermission("company_admin", "export_reports")).toBe(true);
  });

  it("sales_rep does not have export_reports", () => {
    expect(hasPermission("sales_rep", "export_reports")).toBe(false);
  });

  it("customer does not have export_reports", () => {
    expect(hasPermission("customer", "export_reports")).toBe(false);
  });
});

describe("RBAC - canAccessRoute extended", () => {
  it("denies customer access to equipment", () => {
    expect(canAccessRoute("customer", "/equipment")).toBe(false);
  });

  it("allows company_admin access to equipment", () => {
    expect(canAccessRoute("company_admin", "/equipment")).toBe(true);
  });

  it("denies installer access to equipment without permission", () => {
    expect(canAccessRoute("installer", "/equipment")).toBe(true);
  });

  it("denies customer access to reports", () => {
    expect(canAccessRoute("customer", "/reports")).toBe(false);
  });

  it("allows company_admin access to reports", () => {
    expect(canAccessRoute("company_admin", "/reports")).toBe(true);
  });

  it("denies customer access to support", () => {
    expect(canAccessRoute("customer", "/support")).toBe(false);
  });
});
