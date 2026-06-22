import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { Lead, Customer, ActivityLog } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface LeadWithCustomer extends Lead {
  customer?: Customer | null;
}

export interface LeadDetail extends Lead {
  customer?: Customer | null;
  activity?: ActivityLog[];
}

export async function getLeadsForCurrentCompany(params?: PaginationParams): Promise<PaginatedResult<Lead>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = params?.page || 1;
  const pageSize = params?.pageSize || 20;

  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("leads")
    .select("*", { count: "exact", head: false })
    .eq("company_id", ctx.companyId);

  if (params?.search) {
    query = query.or(
      `first_name.ilike.%${params.search}%,last_name.ilike.%${params.search}%,email.ilike.%${params.search}%`
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching leads:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as Lead[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getLeadByIdForCurrentCompany(id: string): Promise<LeadDetail | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leads")
    .select("*, customer:customer_id(*)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching lead:", error);
    return null;
  }

  const lead = data as Lead & { customer: Customer | null };

  const { data: activity } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("entity_type", "lead")
    .eq("entity_id", id)
    .order("created_at", { ascending: false })
    .limit(10);

  return {
    ...lead,
    customer: lead.customer || null,
    activity: (activity as ActivityLog[]) || [],
  };
}
