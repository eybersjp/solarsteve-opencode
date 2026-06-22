import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { SiteSurvey, Lead, Customer } from "@/types/database";

export interface SiteSurveyWithRelations extends SiteSurvey {
  lead?: Lead | null;
  customer?: Customer | null;
}

export interface SiteSurveyFormOptions {
  leads: { id: string; name: string }[];
  customers: { id: string; name: string }[];
}

export async function getSiteSurveyFormOptions(): Promise<SiteSurveyFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [leadsResult, customersResult] = await Promise.all([
    supabase
      .from("leads")
      .select("id, first_name, last_name")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("customers")
      .select("id, name")
      .eq("company_id", ctx.companyId)
      .order("name", { ascending: true }),
  ]);

  return {
    leads: (leadsResult.data || []).map((l) => ({
      id: l.id,
      name: `${l.first_name}${l.last_name ? ` ${l.last_name}` : ""}`,
    })),
    customers: (customersResult.data || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
  };
}

export async function getSiteSurveysForCurrentCompany(): Promise<SiteSurveyWithRelations[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_surveys")
    .select("*, lead:lead_id(id, first_name, last_name), customer:customer_id(id, name)")
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching site surveys:", error);
    return [];
  }

  return (data as SiteSurveyWithRelations[]) || [];
}

export async function getSiteSurveyByIdForCurrentCompany(id: string): Promise<SiteSurveyWithRelations | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_surveys")
    .select("*, lead:lead_id(id, first_name, last_name), customer:customer_id(id, name)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching site survey:", error);
    return null;
  }

  return data as SiteSurveyWithRelations;
}

export async function getSiteSurveysForLead(leadId: string): Promise<SiteSurvey[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_surveys")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching site surveys for lead:", error);
    return [];
  }

  return (data as SiteSurvey[]) || [];
}

export async function getSiteSurveysForCustomer(customerId: string): Promise<SiteSurvey[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_surveys")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching site surveys for customer:", error);
    return [];
  }

  return (data as SiteSurvey[]) || [];
}
