import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { Customer, Lead, ActivityLog } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface CustomerDetail extends Customer {
  leads?: Lead[];
  activity?: ActivityLog[];
}

export async function getCustomersForCurrentCompany(params?: PaginationParams): Promise<PaginatedResult<Customer>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = params?.page || 1;
  const pageSize = params?.pageSize || 20;

  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("customers")
    .select("*", { count: "exact", head: false })
    .eq("company_id", ctx.companyId);

  if (params?.search) {
    query = query.or(
      `name.ilike.%${params.search}%,company_name.ilike.%${params.search}%,email.ilike.%${params.search}%`
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching customers:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as Customer[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getCustomerByIdForCurrentCompany(id: string): Promise<CustomerDetail | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching customer:", error);
    return null;
  }

  const customer = data as Customer;

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", id)
    .order("created_at", { ascending: false });

  const { data: activity } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("entity_type", "customer")
    .eq("entity_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  return {
    ...customer,
    leads: (leads as Lead[]) || [],
    activity: (activity as ActivityLog[]) || [],
  };
}
