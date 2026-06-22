import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export interface PortalContext {
  userId: string;
  email: string;
  fullName: string;
  companyId: string;
  customerId: string;
  role: string;
}

export async function requirePortalCustomer(): Promise<PortalContext> {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: userProfile, error: profileError } = await supabase
    .from("users")
    .select("id, email, full_name")
    .eq("id", user.id)
    .single();

  if (profileError || !userProfile) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } = await supabase
    .from("company_members")
    .select("id, company_id, role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single();

  if (membershipError || !membership) {
    redirect("/login");
  }

  if (membership.role !== "customer") {
    redirect("/dashboard");
  }

  const { data: customerUser, error: cuError } = await supabase
    .from("customer_users")
    .select("customer_id")
    .eq("user_id", user.id)
    .eq("company_id", membership.company_id)
    .eq("is_active", true)
    .single();

  if (cuError || !customerUser) {
    redirect("/login");
  }

  const { data: customer } = await supabase
    .from("customers")
    .select("id")
    .eq("id", customerUser.customer_id)
    .eq("company_id", membership.company_id)
    .single();

  if (!customer) {
    redirect("/login");
  }

  return {
    userId: userProfile.id,
    email: userProfile.email,
    fullName: userProfile.full_name,
    companyId: membership.company_id,
    customerId: customerUser.customer_id,
    role: membership.role,
  };
}
