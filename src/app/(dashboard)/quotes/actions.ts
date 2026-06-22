"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import {
  calculateSubtotal,
  calculateVAT,
  generateQuoteNumber,
  parseQuoteSlug,
} from "@/lib/quotes/calculations";
import { isValidQuoteTransition } from "@/lib/quotes/status";
import type { QuoteStatus } from "@/types/database";

const uuidSchema = z.string().uuid("Invalid ID format");

const quoteItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  category: z.string().optional(),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unit_price: z.coerce.number().min(0, "Unit price must be 0 or more"),
  equipment_id: z.string().uuid().optional().nullable(),
});

const quoteSchema = z
  .object({
    lead_id: z.string().uuid().optional().nullable(),
    customer_id: z.string().uuid().optional().nullable(),
    design_id: z.string().uuid().optional().nullable(),
    payment_terms: z.string().optional(),
    validity_date: z.string().optional(),
    terms_conditions: z.string().optional(),
    notes: z.string().optional(),
    items: z.array(quoteItemSchema).min(1, "At least one item is required"),
  })
  .refine(
    (data) => data.lead_id || data.customer_id,
    "At least one of lead or customer is required"
  );

export type QuoteInput = z.infer<typeof quoteSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

async function getNextQuoteSequence(
  supabase: ReturnType<typeof createClient> extends Promise<infer T> ? T : never,
  companyId: string
): Promise<number> {
  const { data: maxQuote } = await supabase
    .from("quotes")
    .select("quote_number")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (!maxQuote || maxQuote.length === 0) return 1;

  const last = maxQuote[0].quote_number;
  const parts = last.split("-");
  const seqStr = parts[parts.length - 1];
  const seq = parseInt(seqStr, 10);
  return isNaN(seq) ? 1 : seq + 1;
}

export async function createQuoteAction(
  input: QuoteInput
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "create_quotes");
    const supabase = await createClient();

    const validated = quoteSchema.parse(input);

    const { data: company } = await supabase
      .from("companies")
      .select("slug, name")
      .eq("id", ctx.companyId)
      .single();

    const slug = company
      ? parseQuoteSlug(company.slug || company.name)
      : "COMPANY";

    const sequence = await getNextQuoteSequence(supabase, ctx.companyId);
    const quoteNumber = generateQuoteNumber(slug, sequence);

    const subtotal = calculateSubtotal(validated.items);
    const vat = calculateVAT(subtotal);
    const total = subtotal + vat;

    if (validated.customer_id) {
      const { data: customer } = await supabase
        .from("customers")
        .select("id")
        .eq("id", validated.customer_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!customer) {
        return { success: false, error: "Customer not found" };
      }
    }

    if (validated.lead_id) {
      const { data: lead } = await supabase
        .from("leads")
        .select("id")
        .eq("id", validated.lead_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!lead) {
        return { success: false, error: "Lead not found" };
      }
    }

    if (validated.design_id) {
      const { data: design } = await supabase
        .from("system_designs")
        .select("id")
        .eq("id", validated.design_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!design) {
        return { success: false, error: "System design not found" };
      }
    }

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        company_id: ctx.companyId,
        lead_id: validated.lead_id || null,
        customer_id: validated.customer_id || null,
        design_id: validated.design_id || null,
        quote_number: quoteNumber,
        status: "draft",
        equipment_cost: subtotal,
        labour_cost: 0,
        materials_cost: 0,
        compliance_cost: 0,
        optional_extras: 0,
        discount: 0,
        vat_amount: vat,
        total_price: total,
        payment_terms: validated.payment_terms || null,
        validity_date: validated.validity_date || null,
        terms_conditions: validated.terms_conditions || null,
        notes: validated.notes || null,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (quoteError) {
      console.error("Create quote error:", quoteError);
      return { success: false, error: quoteError.message };
    }

    const itemsToInsert = validated.items.map((item) => ({
      quote_id: quote.id,
      description: item.description,
      category: item.category || null,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.quantity * item.unit_price,
    }));

    const { error: itemsError } = await supabase
      .from("quote_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("Create quote items error:", itemsError);
      return { success: false, error: itemsError.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "quote_created",
      entityType: "quote",
      entityId: quote.id,
      details: { quote_number: quoteNumber, total },
    });

    revalidatePath("/quotes");
    revalidatePath("/dashboard");
    return { success: true, data: { id: quote.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Create quote action error:", err);
    return { success: false, error: "Failed to create quote" };
  }
}

export async function updateQuoteAction(
  id: string,
  input: QuoteInput
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_quotes");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const validated = quoteSchema.parse(input);

    const { data: existing } = await supabase
      .from("quotes")
      .select("status, quote_number, customer_id, lead_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Quote not found" };
    }

    if (existing.status !== "draft") {
      return {
        success: false,
        error: "Only draft quotes can be edited",
      };
    }

    const subtotal = calculateSubtotal(validated.items);
    const vat = calculateVAT(subtotal);
    const total = subtotal + vat;

    const { error: quoteError } = await supabase
      .from("quotes")
      .update({
        lead_id: validated.lead_id || null,
        customer_id: validated.customer_id || null,
        design_id: validated.design_id || null,
        equipment_cost: subtotal,
        vat_amount: vat,
        total_price: total,
        payment_terms: validated.payment_terms || null,
        validity_date: validated.validity_date || null,
        terms_conditions: validated.terms_conditions || null,
        notes: validated.notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (quoteError) {
      console.error("Update quote error:", quoteError);
      return { success: false, error: quoteError.message };
    }

    const { error: deleteItemsError } = await supabase
      .from("quote_items")
      .delete()
      .eq("quote_id", validatedId);

    if (deleteItemsError) {
      console.error("Delete old items error:", deleteItemsError);
      return { success: false, error: deleteItemsError.message };
    }

    const itemsToInsert = validated.items.map((item) => ({
      quote_id: validatedId,
      description: item.description,
      category: item.category || null,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.quantity * item.unit_price,
    }));

    const { error: itemsError } = await supabase
      .from("quote_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("Insert quote items error:", itemsError);
      return { success: false, error: itemsError.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "quote_updated",
      entityType: "quote",
      entityId: validatedId,
      details: { quote_number: existing.quote_number },
    });

    revalidatePath("/quotes");
    revalidatePath(`/quotes/${validatedId}`);
    revalidatePath("/dashboard");
    if (existing.customer_id) {
      revalidatePath(`/customers/${existing.customer_id}`);
    }
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update quote action error:", err);
    return { success: false, error: "Failed to update quote" };
  }
}

export async function deleteQuoteAction(
  id: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "delete_quotes");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("quotes")
      .select("status, quote_number")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Quote not found" };
    }

    if (existing.status !== "draft") {
      return {
        success: false,
        error: "Only draft quotes can be deleted",
      };
    }

    const { error } = await supabase
      .from("quotes")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete quote error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "quote_deleted",
      entityType: "quote",
      entityId: validatedId,
      details: { quote_number: existing.quote_number },
    });

    revalidatePath("/quotes");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Delete quote action error:", err);
    return { success: false, error: "Failed to delete quote" };
  }
}

export async function updateQuoteStatusAction(
  id: string,
  status: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_quotes");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const newStatus = status as QuoteStatus;

    const { data: existing } = await supabase
      .from("quotes")
      .select("status, quote_number, customer_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Quote not found" };
    }

    if (
      !isValidQuoteTransition(existing.status as QuoteStatus, newStatus)
    ) {
      return {
        success: false,
        error: `Cannot transition from ${existing.status} to ${status}`,
      };
    }

    const updateData: Record<string, string | null> = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };

    if (newStatus === "sent") updateData.sent_at = new Date().toISOString();
    if (newStatus === "viewed") updateData.viewed_at = new Date().toISOString();
    if (newStatus === "accepted")
      updateData.accepted_at = new Date().toISOString();
    if (newStatus === "rejected") {
      const { data: rejQuote } = await supabase
        .from("quotes")
        .select("rejected_at")
        .eq("id", validatedId)
        .single();
      if (!rejQuote?.rejected_at) {
        updateData.rejected_at = new Date().toISOString();
      }
    }

    const { error } = await supabase
      .from("quotes")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update quote status error:", error);
      return { success: false, error: error.message };
    }

    const actionMap: Record<string, string> = {
      sent: "quote_sent",
      viewed: "quote_viewed",
      accepted: "quote_accepted",
      rejected: "quote_rejected",
      expired: "quote_expired",
    };

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: actionMap[newStatus] || "quote_status_changed",
      entityType: "quote",
      entityId: validatedId,
      details: { new_status: newStatus },
    });

    revalidatePath("/quotes");
    revalidatePath(`/quotes/${validatedId}`);
    revalidatePath("/dashboard");
    if (existing.customer_id) {
      revalidatePath(`/customers/${existing.customer_id}`);
    }
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update quote status error:", err);
    return { success: false, error: "Failed to update quote status" };
  }
}

export async function acceptQuoteAction(
  id: string
): Promise<ActionResponse> {
  return updateQuoteStatusAction(id, "accepted");
}

export async function rejectQuoteAction(
  id: string
): Promise<ActionResponse> {
  return updateQuoteStatusAction(id, "rejected");
}

export async function markQuoteViewedAction(
  id: string
): Promise<ActionResponse> {
  return updateQuoteStatusAction(id, "viewed");
}

export async function expireQuoteAction(
  id: string
): Promise<ActionResponse> {
  return updateQuoteStatusAction(id, "expired");
}

export async function convertQuoteToProjectAction(
  quoteId: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_projects");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(quoteId);

    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .select("*")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (quoteError || !quote) {
      return { success: false, error: "Quote not found" };
    }

    if (quote.status !== "accepted") {
      return {
        success: false,
        error: "Only accepted quotes can be converted to projects",
      };
    }

    if (quote.project_id) {
      return {
        success: false,
        error: "Quote has already been converted to a project",
      };
    }

    const { data: company } = await supabase
      .from("companies")
      .select("slug, name")
      .eq("id", ctx.companyId)
      .single();

    const year = new Date().getFullYear();

    const { data: maxProject } = await supabase
      .from("projects")
      .select("project_number")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false })
      .limit(1);

    let nextSeq = 1;
    if (maxProject && maxProject.length > 0) {
      const last = maxProject[0].project_number;
      const parts = last.split("-");
      const seqStr = parts[parts.length - 1];
      const seq = parseInt(seqStr, 10);
      if (!isNaN(seq)) nextSeq = seq + 1;
    }

    const projectNumber = `P-${year}-${nextSeq.toString().padStart(5, "0")}`;

    let customerId = quote.customer_id;

    if (!customerId && quote.lead_id) {
      const { data: lead } = await supabase
        .from("leads")
        .select("customer_id, first_name, last_name, email, phone, site_address, notes")
        .eq("id", quote.lead_id)
        .single();

      if (lead?.customer_id) {
        customerId = lead.customer_id;
      } else if (lead) {
        const { data: newCustomer } = await supabase
          .from("customers")
          .insert({
            company_id: ctx.companyId,
            name: `${lead.first_name}${lead.last_name ? ` ${lead.last_name}` : ""}`,
            email: lead.email,
            phone: lead.phone,
            address: lead.site_address,
            notes: lead.notes,
            created_by: ctx.userId,
          })
          .select("id")
          .single();

        if (newCustomer) {
          customerId = newCustomer.id;
          await supabase
            .from("leads")
            .update({ customer_id: newCustomer.id })
            .eq("id", quote.lead_id);
        }
      }
    }

    const projectTitle = company
      ? `Solar Installation - ${company.name}`
      : `Project ${quote.quote_number}`;

    const { data: project, error: projError } = await supabase
      .from("projects")
      .insert({
        company_id: ctx.companyId,
        lead_id: quote.lead_id,
        customer_id: customerId,
        quote_id: quote.id,
        design_id: quote.design_id,
        project_number: projectNumber,
        title: projectTitle,
        status: "approved",
        notes: quote.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (projError) {
      console.error("Create project error:", projError);
      return { success: false, error: projError.message };
    }

    await supabase
      .from("quotes")
      .update({
        project_id: project.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedId);

    const { DEFAULT_MILESTONES } = await import("@/lib/projects/milestones");
    const milestonesToInsert = DEFAULT_MILESTONES.map((m) => ({
      company_id: ctx.companyId,
      project_id: project.id,
      title: m.title,
      description: m.description,
    }));

    const { error: milestonesError } = await supabase
      .from("project_milestones")
      .insert(milestonesToInsert);

    if (milestonesError) {
      console.error("Create milestones error:", milestonesError);
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "quote_converted_to_project",
      entityType: "quote",
      entityId: validatedId,
      details: {
        project_id: project.id,
        project_number: projectNumber,
      },
    });

    revalidatePath("/quotes");
    revalidatePath(`/quotes/${validatedId}`);
    revalidatePath("/projects");
    revalidatePath(`/projects/${project.id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: project.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Convert quote to project error:", err);
    return { success: false, error: "Failed to convert quote to project" };
  }
}
