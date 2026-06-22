"use client";

import { createContext, useContext, useMemo } from "react";
import type { UserRole } from "@/types/database";
import { hasPermission as rbacHasPermission, canAccessRoute, type Permission } from "@/lib/auth/rbac";

interface UserInfo {
  fullName: string;
  email: string;
  role: UserRole;
}

interface RbacContextValue {
  user: UserInfo;
  role: UserRole;
  hasPermission: (permission: Permission) => boolean;
  canAccess: (pathname: string) => boolean;
}

const RbacContext = createContext<RbacContextValue | null>(null);

export function RbacProvider({
  user,
  children,
}: {
  user: UserInfo;
  children: React.ReactNode;
}) {
  const value = useMemo<RbacContextValue>(() => {
    const role = user.role;
    return {
      user,
      role,
      hasPermission: (permission: Permission) => rbacHasPermission(role, permission),
      canAccess: (pathname: string) => canAccessRoute(role, pathname),
    };
  }, [user]);

  return <RbacContext.Provider value={value}>{children}</RbacContext.Provider>;
}

export function useUserRole(): { user: UserInfo; role: UserRole } {
  const ctx = useContext(RbacContext);
  if (!ctx) throw new Error("useUserRole must be used within RbacProvider");
  return { user: ctx.user, role: ctx.role };
}

export function usePermission(permission: Permission): boolean {
  const ctx = useContext(RbacContext);
  if (!ctx) throw new Error("usePermission must be used within RbacProvider");
  return ctx.hasPermission(permission);
}

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const hasAccess = usePermission(permission);
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}
