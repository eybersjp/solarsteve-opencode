import { requireUser } from "@/lib/auth/context";
import { DashboardLayoutClient } from "@/components/layout/dashboard-layout-client";
import { canAccessRoute } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  if (!canAccessRoute(user.role, "/dashboard")) {
    redirect("/portal");
  }

  return (
    <DashboardLayoutClient
      user={{
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      }}
    >
      {children}
    </DashboardLayoutClient>
  );
}
