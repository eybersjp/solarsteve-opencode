import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { UserRole } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  fullName: string;
  companyId: string;
  role: UserRole;
  membershipId: string;
}

export async function getCurrentUser(): Promise<AuthContext | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: userProfile, error: profileError } = await supabase
    .from("users")
    .select("id, email, full_name")
    .eq("id", user.id)
    .single();

  if (profileError || !userProfile) {
    return null;
  }

  const { data: membership, error: membershipError } = await supabase
    .from("company_members")
    .select("id, company_id, role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (membershipError || !membership) {
    return null;
  }

  return {
    userId: userProfile.id,
    email: userProfile.email,
    fullName: userProfile.full_name,
    companyId: membership.company_id,
    role: membership.role as UserRole,
    membershipId: membership.id,
  };
}

export async function requireUser(): Promise<AuthContext> {
  const ctx = await getCurrentUser();
  if (!ctx) {
    redirect("/login");
  }
  return ctx;
}

export async function requireCompany(): Promise<string> {
  const ctx = await requireUser();
  return ctx.companyId;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<AuthContext> {
  const ctx = await requireUser();
  if (!allowedRoles.includes(ctx.role)) {
    redirect("/dashboard");
  }
  return ctx;
}
