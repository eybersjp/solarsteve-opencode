"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getAllowedNavItems } from "@/lib/auth/rbac";
import type { UserRole } from "@/types/database";
import {
  LayoutDashboard,
  Users,
  Contact,
  MapPin,
  Sun,
  FileText,
  FolderOpen,
  CheckSquare,
  Paperclip,
  Headphones,
  Package,
  BarChart3,
  Settings,
  Zap,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Users,
  Contact,
  MapPin,
  Sun,
  FileText,
  FolderOpen,
  CheckSquare,
  Paperclip,
  Headphones,
  Package,
  BarChart3,
  Settings,
};

interface UserInfo {
  fullName: string;
  email: string;
  role: UserRole;
}

interface SidebarProps {
  className?: string;
  user?: UserInfo;
}

export function Sidebar({ className, user }: SidebarProps) {
  const role = user?.role ?? "customer";
  const visibleNavItems = getAllowedNavItems(role);
  const pathname = usePathname();

  const initials = user
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <aside
      className={cn(
        "flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800",
        className
      )}
    >
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-800">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-500">
          <Zap className="h-5 w-5 text-slate-900" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">Solar Steve</h1>
          <p className="text-xs text-slate-400">Solar CRM</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Main navigation">
        <ul className="space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = iconMap[item.icon];
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-yellow-500/10 text-yellow-500"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {Icon && <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-700 text-sm font-medium" aria-hidden="true">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.fullName || "Guest"}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email || ""}</p>
            {user?.role && (
              <p className="text-xs text-slate-500 truncate capitalize">{user.role.replace(/_/g, " ")}</p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
