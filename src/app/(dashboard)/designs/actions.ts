"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { calculateTotalPvKwp, calculateMonthlyProductionKwh, calculateMonthlySavingsZar } from "@/lib/solar/calculations";

const systemDesignSchema = z.object({
  system_type: z.string().min(1, "System type is required"),
  lead_id: z.string().optional().nullable(),
  customer_id: z.string().optional().nullable(),
  inverter_brand: z.string().optional().nullable(),
  inverter_model: z.string().optional().nullable(),
  inverter_size_kw: z.number().min(0).optional().nullable(),
  num_inverters: z.number().int().min(0).optional(),
  battery_brand: z.string().optional().nullable(),
  battery_model: z.string().optional().nullable(),
  battery_capacity_kwh: z.number().min(0).optional().nullable(),
  num_batteries: z.number().int().min(0).optional(),
  panel_brand: z.string().optional().nullable(),
  panel_wattage: z.number().int().min(0).optional().nullable(),
  num_panels: z.number().int().min(0).optional().nullable(),
  total_pv_kwp: z.number().min(0).optional().nullable(),
  mounting_type: z.string().optional().nullable(),
  est_daily_production: z.number().min(0).optional().nullable(),
  est_monthly_production: z.number().min(0).optional().nullable(),
  est_savings: z.number().min(0).optional().nullable(),
  backup_load_notes: z.string().optional().nullable(),
  technical_notes: z.string().optional().nullable(),
});

export type SystemDesignInput = z.infer<typeof systemDesignSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createSystemDesignAction(input: SystemDesignInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_designs");
    const supabase = await createClient();

    const validated = systemDesignSchema.parse(input);

    const numPanels = validated.num_panels || 0;
    const panelWattage = validated.panel_wattage || 0;

    const totalPvKwp = calculateTotalPvKwp(numPanels, panelWattage);
    const estMonthlyProduction = calculateMonthlyProductionKwh(totalPvKwp);
    const estDailyProduction = totalPvKwp > 0 ? estMonthlyProduction / 30 : null;
    const estSavings = calculateMonthlySavingsZar(estMonthlyProduction);

    const insertData = {
      company_id: ctx.companyId,
      system_type: validated.system_type,
      lead_id: validated.lead_id || null,
      customer_id: validated.customer_id || null,
      inverter_brand: validated.inverter_brand || null,
      inverter_model: validated.inverter_model || null,
      inverter_size_kw: validated.inverter_size_kw || null,
      num_inverters: validated.num_inverters || 1,
      battery_brand: validated.battery_brand || null,
      battery_model: validated.battery_model || null,
      battery_capacity_kwh: validated.battery_capacity_kwh || null,
      num_batteries: validated.num_batteries || 0,
      panel_brand: validated.panel_brand || null,
      panel_wattage: validated.panel_wattage || null,
      num_panels: validated.num_panels || null,
      total_pv_kwp: totalPvKwp > 0 ? totalPvKwp : null,
      mounting_type: validated.mounting_type || null,
      est_daily_production: estDailyProduction,
      est_monthly_production: estMonthlyProduction > 0 ? estMonthlyProduction : null,
      est_savings: estSavings > 0 ? estSavings : null,
      backup_load_notes: validated.backup_load_notes || null,
      technical_notes: validated.technical_notes || null,
      designed_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("system_designs")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create system design error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "system_design_created",
      entityType: "system_design",
      entityId: data.id,
      details: { system_type: validated.system_type },
    });

    revalidatePath("/designs");
    revalidatePath("/site-surveys");
    if (validated.lead_id) revalidatePath(`/leads/${validated.lead_id}`);
    if (validated.customer_id) revalidatePath(`/customers/${validated.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    console.error("Create system design action error:", err);
    return { success: false, error: "Failed to create system design" };
  }
}

export async function updateSystemDesignAction(id: string, input: SystemDesignInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_designs");
    const supabase = await createClient();

    const validated = systemDesignSchema.parse(input);

    const numPanels = validated.num_panels || 0;
    const panelWattage = validated.panel_wattage || 0;

    const totalPvKwp = calculateTotalPvKwp(numPanels, panelWattage);
    const estMonthlyProduction = calculateMonthlyProductionKwh(totalPvKwp);
    const estDailyProduction = totalPvKwp > 0 ? estMonthlyProduction / 30 : null;
    const estSavings = calculateMonthlySavingsZar(estMonthlyProduction);

    const updateData = {
      system_type: validated.system_type,
      lead_id: validated.lead_id || null,
      customer_id: validated.customer_id || null,
      inverter_brand: validated.inverter_brand || null,
      inverter_model: validated.inverter_model || null,
      inverter_size_kw: validated.inverter_size_kw || null,
      num_inverters: validated.num_inverters || 1,
      battery_brand: validated.battery_brand || null,
      battery_model: validated.battery_model || null,
      battery_capacity_kwh: validated.battery_capacity_kwh || null,
      num_batteries: validated.num_batteries || 0,
      panel_brand: validated.panel_brand || null,
      panel_wattage: validated.panel_wattage || null,
      num_panels: validated.num_panels || null,
      total_pv_kwp: totalPvKwp > 0 ? totalPvKwp : null,
      mounting_type: validated.mounting_type || null,
      est_daily_production: estDailyProduction,
      est_monthly_production: estMonthlyProduction > 0 ? estMonthlyProduction : null,
      est_savings: estSavings > 0 ? estSavings : null,
      backup_load_notes: validated.backup_load_notes || null,
      technical_notes: validated.technical_notes || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("system_designs")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update system design error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "system_design_updated",
      entityType: "system_design",
      entityId: id,
      details: { system_type: validated.system_type },
    });

    revalidatePath("/designs");
    revalidatePath(`/designs/${id}`);
    revalidatePath("/site-surveys");
    if (validated.lead_id) revalidatePath(`/leads/${validated.lead_id}`);
    if (validated.customer_id) revalidatePath(`/customers/${validated.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    console.error("Update system design action error:", err);
    return { success: false, error: "Failed to update system design" };
  }
}

export async function deleteSystemDesignAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_designs");
    const supabase = await createClient();

    const { data: design } = await supabase
      .from("system_designs")
      .select("lead_id, customer_id")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .single();

    const { error } = await supabase
      .from("system_designs")
      .delete()
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete system design error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "system_design_deleted",
      entityType: "system_design",
      entityId: id,
    });

    revalidatePath("/designs");
    revalidatePath("/site-surveys");
    if (design?.lead_id) revalidatePath(`/leads/${design.lead_id}`);
    if (design?.customer_id) revalidatePath(`/customers/${design.customer_id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete system design action error:", err);
    return { success: false, error: "Failed to delete system design" };
  }
}
