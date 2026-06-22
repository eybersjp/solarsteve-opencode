import { requirePermissionForCurrentUser } from "@/lib/auth/permissions";

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermissionForCurrentUser("manage_settings");
  return <>{children}</>;
}
