"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { isValidTransition } from "@/lib/validations/lead-status";
import type { LeadStatus } from "@/types/database";

const uuidSchema = z.string().uuid("Invalid lead ID format");

const leadSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  site_address: z.string().optional(),
  source: z.string().min(1, "Source is required"),
  status: z.string().min(1, "Status is required"),
  electricity_usage_kwh: z.coerce.number().optional(),
  monthly_electricity_spend: z.coerce.number().optional(),
  property_type: z.string().optional(),
  solar_interest: z.string().optional(),
  notes: z.string().optional(),
  follow_up_date: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createLeadAction(input: LeadInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "create_leads");
    const supabase = await createClient();

    const validated = leadSchema.parse(input);

    const insertData = {
      company_id: ctx.companyId,
      first_name: validated.first_name,
      last_name: validated.last_name || null,
      email: validated.email || null,
      phone: validated.phone || null,
      whatsapp: validated.whatsapp || null,
      site_address: validated.site_address || null,
      source: validated.source,
      status: validated.status,
      electricity_usage_kwh: validated.electricity_usage_kwh || null,
      monthly_electricity_spend: validated.monthly_electricity_spend || null,
      property_type: validated.property_type || null,
      solar_interest: validated.solar_interest || null,
      notes: validated.notes || null,
      follow_up_date: validated.follow_up_date || null,
      created_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("leads")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create lead error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "lead_created",
      entityType: "lead",
      entityId: data.id,
      details: { first_name: validated.first_name, last_name: validated.last_name },
    });

    revalidatePath("/leads");
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    console.error("Create lead action error:", err);
    return { success: false, error: "Failed to create lead" };
  }
}

export async function updateLeadAction(id: string, input: LeadInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_leads");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const validated = leadSchema.parse(input);

    const { data: existing } = await supabase
      .from("leads")
      .select("customer_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    const updateData = {
      first_name: validated.first_name,
      last_name: validated.last_name || null,
      email: validated.email || null,
      phone: validated.phone || null,
      whatsapp: validated.whatsapp || null,
      site_address: validated.site_address || null,
      source: validated.source,
      status: validated.status,
      electricity_usage_kwh: validated.electricity_usage_kwh || null,
      monthly_electricity_spend: validated.monthly_electricity_spend || null,
      property_type: validated.property_type || null,
      solar_interest: validated.solar_interest || null,
      notes: validated.notes || null,
      follow_up_date: validated.follow_up_date || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("leads")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update lead error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "lead_updated",
      entityType: "lead",
      entityId: validatedId,
      details: { first_name: validated.first_name },
    });

    revalidatePath("/leads");
    revalidatePath(`/leads/${validatedId}`);
    revalidatePath("/dashboard");
    if (existing?.customer_id) {
      revalidatePath(`/customers/${existing.customer_id}`);
    }
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    console.error("Update lead action error:", err);
    return { success: false, error: "Failed to update lead" };
  }
}

export async function updateLeadStatusAction(
  id: string,
  status: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_leads");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: current } = await supabase
      .from("leads")
      .select("status, customer_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!current) {
      return { success: false, error: "Lead not found" };
    }

    if (!isValidTransition(current.status, status as LeadStatus)) {
      return { success: false, error: `Cannot transition from ${current.status} to ${status}` };
    }

    const { error } = await supabase
      .from("leads")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update lead status error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "lead_status_changed",
      entityType: "lead",
      entityId: validatedId,
      details: { new_status: status },
    });

    revalidatePath("/leads");
    revalidatePath(`/leads/${validatedId}`);
    revalidatePath("/dashboard");
    if (current.customer_id) {
      revalidatePath(`/customers/${current.customer_id}`);
    }
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    console.error("Update lead status action error:", err);
    return { success: false, error: "Failed to update lead status" };
  }
}

export async function deleteLeadAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "delete_leads");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: lead, error: fetchError } = await supabase
      .from("leads")
      .select("id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (fetchError || !lead) {
      return { success: false, error: "Lead not found" };
    }

    const { error } = await supabase
      .from("leads")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete lead error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "lead_deleted",
      entityType: "lead",
      entityId: validatedId,
    });

    revalidatePath("/leads");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete lead action error:", err);
    return { success: false, error: "Failed to delete lead" };
  }
}

export async function convertLeadToCustomerAction(
  leadId: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_leads");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(leadId);

    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("*")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (leadError || !lead) {
      return { success: false, error: "Lead not found" };
    }

    const customerName = `${lead.first_name}${lead.last_name ? ` ${lead.last_name}` : ""}`;

    const { data: customer, error: custError } = await supabase
      .from("customers")
      .insert({
        company_id: ctx.companyId,
        name: customerName,
        email: lead.email,
        phone: lead.phone,
        whatsapp: lead.whatsapp,
        address: lead.site_address,
        notes: lead.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (custError) {
      return { success: false, error: custError.message };
    }

    await supabase
      .from("leads")
      .update({
        customer_id: customer.id,
        status: "won",
        updated_at: new Date().toISOString(),
      })
      .eq("id", leadId);

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "lead_converted_to_customer",
      entityType: "lead",
      entityId: leadId,
      details: { customer_id: customer.id, customer_name: customerName },
    });

    revalidatePath("/leads");
    revalidatePath(`/leads/${validatedId}`);
    revalidatePath("/customers");
    revalidatePath("/dashboard");
    return { success: true, data: { id: customer.id } };
  } catch (err) {
    console.error("Convert lead to customer error:", err);
    return { success: false, error: "Failed to convert lead to customer" };
  }
}
