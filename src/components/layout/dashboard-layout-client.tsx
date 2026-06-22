"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { RbacProvider } from "@/components/auth/rbac-provider";
import type { UserRole } from "@/types/database";

interface UserInfo {
  fullName: string;
  email: string;
  role: UserRole;
}

export function DashboardLayoutClient({
  children,
  user,
}: {
  children: React.ReactNode;
  user: UserInfo;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <RbacProvider user={user}>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <div className="hidden lg:flex lg:flex-shrink-0">
          <Sidebar user={user} />
        </div>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 z-50 w-64">
              <Sidebar user={user} />
            </div>
          </div>
        )}

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Topbar onMenuClick={() => setSidebarOpen(true)} user={user} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </RbacProvider>
  );
}
