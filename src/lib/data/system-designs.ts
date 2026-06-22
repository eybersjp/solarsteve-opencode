import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { SystemDesign, Lead, Customer, SiteSurvey, Equipment } from "@/types/database";

export interface SystemDesignWithRelations extends SystemDesign {
  lead?: Lead | null;
  customer?: Customer | null;
  site_survey?: SiteSurvey | null;
}

export interface SystemDesignFormOptions {
  leads: { id: string; name: string }[];
  customers: { id: string; name: string }[];
  siteSurveys: { id: string; label: string }[];
  panels: Equipment[];
  inverters: Equipment[];
  batteries: Equipment[];
}

export async function getSystemDesignFormOptions(): Promise<SystemDesignFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [leadsResult, customersResult, surveysResult, equipmentResult] = await Promise.all([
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
    supabase
      .from("site_surveys")
      .select("id, site_address")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("equipment")
      .select("*")
      .eq("company_id", ctx.companyId)
      .eq("is_active", true)
      .order("brand", { ascending: true }),
  ]);

  const allEquipment = (equipmentResult.data || []) as Equipment[];

  return {
    leads: (leadsResult.data || []).map((l) => ({
      id: l.id,
      name: `${l.first_name}${l.last_name ? ` ${l.last_name}` : ""}`,
    })),
    customers: (customersResult.data || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
    siteSurveys: (surveysResult.data || []).map((s) => ({
      id: s.id,
      label: s.site_address,
    })),
    panels: allEquipment.filter((e) => e.category === "solar_panel"),
    inverters: allEquipment.filter((e) => e.category === "inverter"),
    batteries: allEquipment.filter((e) => e.category === "battery"),
  };
}

export async function getSystemDesignsForCurrentCompany(): Promise<SystemDesignWithRelations[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("system_designs")
    .select("*, lead:lead_id(id, first_name, last_name), customer:customer_id(id, name)")
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching system designs:", error);
    return [];
  }

  return (data as SystemDesignWithRelations[]) || [];
}

export async function getSystemDesignByIdForCurrentCompany(id: string): Promise<SystemDesignWithRelations | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("system_designs")
    .select("*, lead:lead_id(id, first_name, last_name), customer:customer_id(id, name)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching system design:", error);
    return null;
  }

  return data as SystemDesignWithRelations;
}

export async function getSystemDesignsForLead(leadId: string): Promise<SystemDesign[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("system_designs")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching system designs for lead:", error);
    return [];
  }

  return (data as SystemDesign[]) || [];
}

export async function getSystemDesignsForCustomer(customerId: string): Promise<SystemDesign[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("system_designs")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching system designs for customer:", error);
    return [];
  }

  return (data as SystemDesign[]) || [];
}
