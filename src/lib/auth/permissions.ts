import { requireUser } from "@/lib/auth/context";
import { hasPermission, getRolePermissions, type Permission } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";
import type { UserRole } from "@/types/database";

export async function requirePermissionForCurrentUser(permission: Permission): Promise<void> {
  const ctx = await requireUser();
  if (!hasPermission(ctx.role, permission)) {
    redirect("/dashboard");
  }
}

export async function requireAnyPermissionForCurrentUser(permissions: Permission[]): Promise<void> {
  const ctx = await requireUser();
  const hasAny = permissions.some((p) => hasPermission(ctx.role, p));
  if (!hasAny) {
    redirect("/dashboard");
  }
}

export async function getCurrentUserPermissions(): Promise<Permission[]> {
  const ctx = await requireUser();
  return getRolePermissions(ctx.role);
}

export async function checkPermission(
  role: UserRole,
  permission: Permission
): Promise<boolean> {
  return hasPermission(role, permission);
}
