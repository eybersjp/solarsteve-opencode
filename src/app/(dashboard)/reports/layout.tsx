import { requirePermissionForCurrentUser } from "@/lib/auth/permissions";

export default async function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermissionForCurrentUser("view_reports");
  return <>{children}</>;
}
