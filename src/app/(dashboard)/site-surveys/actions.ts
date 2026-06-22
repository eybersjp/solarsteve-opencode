"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const siteSurveySchema = z.object({
  site_address: z.string().min(1, "Site address is required"),
  lead_id: z.string().regex(uuidRegex, "Invalid lead UUID").optional().nullable().or(z.literal("")),
  customer_id: z.string().regex(uuidRegex, "Invalid customer UUID").optional().nullable().or(z.literal("")),
  gps_lat: z.number().optional().nullable(),
  gps_lng: z.number().optional().nullable(),
  roof_type: z.string().optional().nullable(),
  roof_condition: z.string().optional().nullable(),
  roof_orientation: z.string().optional().nullable(),
  available_roof_space: z.number().min(0).optional().nullable(),
  shading_notes: z.string().optional().nullable(),
  db_board_condition: z.string().optional().nullable(),
  main_breaker_size: z.string().optional().nullable(),
  phase_type: z.string().optional().nullable(),
  existing_inverter: z.string().optional().nullable(),
  existing_battery: z.string().optional().nullable(),
  existing_panels: z.string().optional().nullable(),
  generator_present: z.boolean().optional(),
  avg_monthly_usage_kwh: z.number().min(0).optional().nullable(),
  backup_requirements: z.string().optional().nullable(),
  critical_loads: z.string().optional().nullable(),
  geysers: z.boolean().optional(),
  underfloor_heating: z.boolean().optional(),
  pool_pump: z.boolean().optional(),
  air_conditioners: z.boolean().optional(),
  special_loads: z.string().optional().nullable(),
  technician_notes: z.string().optional().nullable(),
}).refine(
  (data) => data.lead_id || data.customer_id,
  { message: "At least one of lead or customer must be selected", path: ["lead_id"] }
);

export type SiteSurveyInput = z.infer<typeof siteSurveySchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createSiteSurveyAction(input: SiteSurveyInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_surveys");
    const supabase = await createClient();

    const validated = siteSurveySchema.parse(input);

    const insertData = {
      company_id: ctx.companyId,
      site_address: validated.site_address,
      lead_id: validated.lead_id || null,
      customer_id: validated.customer_id || null,
      gps_lat: validated.gps_lat || null,
      gps_lng: validated.gps_lng || null,
      roof_type: validated.roof_type || null,
      roof_condition: validated.roof_condition || null,
      roof_orientation: validated.roof_orientation || null,
      available_roof_space: validated.available_roof_space || null,
      shading_notes: validated.shading_notes || null,
      db_board_condition: validated.db_board_condition || null,
      main_breaker_size: validated.main_breaker_size || null,
      phase_type: validated.phase_type || "single_phase",
      existing_inverter: validated.existing_inverter || null,
      existing_battery: validated.existing_battery || null,
      existing_panels: validated.existing_panels || null,
      generator_present: validated.generator_present || false,
      avg_monthly_usage_kwh: validated.avg_monthly_usage_kwh || null,
      backup_requirements: validated.backup_requirements || null,
      critical_loads: validated.critical_loads || null,
      geysers: validated.geysers || false,
      underfloor_heating: validated.underfloor_heating || false,
      pool_pump: validated.pool_pump || false,
      air_conditioners: validated.air_conditioners || false,
      special_loads: validated.special_loads || null,
      technician_notes: validated.technician_notes || null,
      completed_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("site_surveys")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create site survey error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "site_survey_created",
      entityType: "site_survey",
      entityId: data.id,
      details: { site_address: validated.site_address },
    });

    revalidatePath("/site-surveys");
    if (validated.lead_id) revalidatePath(`/leads/${validated.lead_id}`);
    if (validated.customer_id) revalidatePath(`/customers/${validated.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    console.error("Create site survey action error:", err);
    return { success: false, error: "Failed to create site survey" };
  }
}

export async function updateSiteSurveyAction(id: string, input: SiteSurveyInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_surveys");
    const supabase = await createClient();

    const validated = siteSurveySchema.parse(input);

    const updateData = {
      site_address: validated.site_address,
      lead_id: validated.lead_id || null,
      customer_id: validated.customer_id || null,
      gps_lat: validated.gps_lat || null,
      gps_lng: validated.gps_lng || null,
      roof_type: validated.roof_type || null,
      roof_condition: validated.roof_condition || null,
      roof_orientation: validated.roof_orientation || null,
      available_roof_space: validated.available_roof_space || null,
      shading_notes: validated.shading_notes || null,
      db_board_condition: validated.db_board_condition || null,
      main_breaker_size: validated.main_breaker_size || null,
      phase_type: validated.phase_type || "single_phase",
      existing_inverter: validated.existing_inverter || null,
      existing_battery: validated.existing_battery || null,
      existing_panels: validated.existing_panels || null,
      generator_present: validated.generator_present || false,
      avg_monthly_usage_kwh: validated.avg_monthly_usage_kwh || null,
      backup_requirements: validated.backup_requirements || null,
      critical_loads: validated.critical_loads || null,
      geysers: validated.geysers || false,
      underfloor_heating: validated.underfloor_heating || false,
      pool_pump: validated.pool_pump || false,
      air_conditioners: validated.air_conditioners || false,
      special_loads: validated.special_loads || null,
      technician_notes: validated.technician_notes || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("site_surveys")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update site survey error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "site_survey_updated",
      entityType: "site_survey",
      entityId: id,
      details: { site_address: validated.site_address },
    });

    revalidatePath("/site-surveys");
    revalidatePath(`/site-surveys/${id}`);
    if (validated.lead_id) revalidatePath(`/leads/${validated.lead_id}`);
    if (validated.customer_id) revalidatePath(`/customers/${validated.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    console.error("Update site survey action error:", err);
    return { success: false, error: "Failed to update site survey" };
  }
}

export async function deleteSiteSurveyAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_surveys");
    const supabase = await createClient();

    const { data: survey } = await supabase
      .from("site_surveys")
      .select("lead_id, customer_id")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .single();

    const { error } = await supabase
      .from("site_surveys")
      .delete()
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete site survey error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "site_survey_deleted",
      entityType: "site_survey",
      entityId: id,
    });

    revalidatePath("/site-surveys");
    if (survey?.lead_id) revalidatePath(`/leads/${survey.lead_id}`);
    if (survey?.customer_id) revalidatePath(`/customers/${survey.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete site survey action error:", err);
    return { success: false, error: "Failed to delete site survey" };
  }
}
