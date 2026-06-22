"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { isValidProjectTransition } from "@/lib/projects/status";
import type { ProjectStatus } from "@/types/database";

const uuidSchema = z.string().uuid("Invalid ID format");

const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  customer_id: z.string().uuid().optional().nullable(),
  lead_id: z.string().uuid().optional().nullable(),
  quote_id: z.string().uuid().optional().nullable(),
  design_id: z.string().uuid().optional().nullable(),
  site_address: z.string().optional(),
  installation_date: z.string().optional(),
  commissioning_date: z.string().optional(),
  notes: z.string().optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

async function getNextProjectSequence(
  supabase: Awaited<ReturnType<typeof createClient>>,
  companyId: string,
  year: number
): Promise<number> {
  const { data: maxProject } = await supabase
    .from("projects")
    .select("project_number")
    .eq("company_id", companyId)
    .like("project_number", `P-${year}-%`)
    .order("created_at", { ascending: false })
    .limit(1);

  if (!maxProject || maxProject.length === 0) return 1;

  const last = maxProject[0].project_number;
  const parts = last.split("-");
  const seqStr = parts[parts.length - 1];
  const seq = parseInt(seqStr, 10);
  return isNaN(seq) ? 1 : seq + 1;
}

export async function createProjectAction(
  input: ProjectInput
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_projects");
    const supabase = await createClient();

    const validated = projectSchema.parse(input);
    const year = new Date().getFullYear();
    const sequence = await getNextProjectSequence(supabase, ctx.companyId, year);
    const projectNumber = `P-${year}-${sequence.toString().padStart(5, "0")}`;

    const insertData = {
      company_id: ctx.companyId,
      lead_id: validated.lead_id || null,
      customer_id: validated.customer_id || null,
      quote_id: validated.quote_id || null,
      design_id: validated.design_id || null,
      project_number: projectNumber,
      title: validated.title,
      status: "approved" as const,
      site_address: validated.site_address || null,
      installation_date: validated.installation_date || null,
      commissioning_date: validated.commissioning_date || null,
      notes: validated.notes || null,
      assigned_installers: [],
      created_by: ctx.userId,
    };

    const { data: project, error } = await supabase
      .from("projects")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create project error:", error);
      return { success: false, error: error.message };
    }

    if (validated.quote_id) {
      await supabase
        .from("quotes")
        .update({
          project_id: project.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", validated.quote_id);
    }

    const { DEFAULT_MILESTONES } = await import("@/lib/projects/milestones");
    const milestonesToInsert = DEFAULT_MILESTONES.map((m) => ({
      company_id: ctx.companyId,
      project_id: project.id,
      title: m.title,
      description: m.description,
    }));

    await supabase.from("project_milestones").insert(milestonesToInsert);

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "project_created",
      entityType: "project",
      entityId: project.id,
      details: { project_number: projectNumber, title: validated.title },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    return { success: true, data: { id: project.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Create project action error:", err);
    return { success: false, error: "Failed to create project" };
  }
}

export async function createProjectFromQuoteAction(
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
        error: "Quote is already linked to a project",
      };
    }

    const year = new Date().getFullYear();
    const sequence = await getNextProjectSequence(supabase, ctx.companyId, year);
    const projectNumber = `P-${year}-${sequence.toString().padStart(5, "0")}`;

    let customerId = quote.customer_id;
    if (!customerId && quote.lead_id) {
      const { data: lead } = await supabase
        .from("leads")
        .select("customer_id")
        .eq("id", quote.lead_id)
        .single();
      if (lead?.customer_id) {
        customerId = lead.customer_id;
      } else if (lead) {
        const { data: leadFull } = await supabase
          .from("leads")
          .select("first_name, last_name, email, phone, site_address, notes")
          .eq("id", quote.lead_id)
          .single();
        if (leadFull) {
          const { data: newCust } = await supabase
            .from("customers")
            .insert({
              company_id: ctx.companyId,
              name: `${leadFull.first_name}${leadFull.last_name ? ` ${leadFull.last_name}` : ""}`,
              email: leadFull.email,
              phone: leadFull.phone,
              address: leadFull.site_address,
              notes: leadFull.notes,
              created_by: ctx.userId,
            })
            .select("id")
            .single();
          if (newCust) {
            customerId = newCust.id;
            await supabase
              .from("leads")
              .update({ customer_id: newCust.id })
              .eq("id", quote.lead_id);
          }
        }
      }
    }

    const title = `Project ${quote.quote_number}`;

    const { data: project, error: projError } = await supabase
      .from("projects")
      .insert({
        company_id: ctx.companyId,
        lead_id: quote.lead_id,
        customer_id: customerId,
        quote_id: quote.id,
        design_id: quote.design_id,
        project_number: projectNumber,
        title,
        status: "approved",
        notes: quote.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (projError) {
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
    await supabase.from("project_milestones").insert(
      DEFAULT_MILESTONES.map((m) => ({
        company_id: ctx.companyId,
        project_id: project.id,
        title: m.title,
        description: m.description,
      }))
    );

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "project_created_from_quote",
      entityType: "project",
      entityId: project.id,
      details: { quote_id: validatedId, project_number: projectNumber },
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
    console.error("Create project from quote error:", err);
    return { success: false, error: "Failed to create project from quote" };
  }
}

export async function updateProjectAction(
  id: string,
  input: ProjectInput
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_projects");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const validated = projectSchema.parse(input);

    const { data: existing } = await supabase
      .from("projects")
      .select("project_number")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Project not found" };
    }

    const { error } = await supabase
      .from("projects")
      .update({
        title: validated.title,
        customer_id: validated.customer_id || null,
        lead_id: validated.lead_id || null,
        quote_id: validated.quote_id || null,
        design_id: validated.design_id || null,
        site_address: validated.site_address || null,
        installation_date: validated.installation_date || null,
        commissioning_date: validated.commissioning_date || null,
        notes: validated.notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update project error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "project_updated",
      entityType: "project",
      entityId: validatedId,
      details: { title: validated.title },
    });

    revalidatePath("/projects");
    revalidatePath(`/projects/${validatedId}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update project action error:", err);
    return { success: false, error: "Failed to update project" };
  }
}

export async function updateProjectStatusAction(
  id: string,
  status: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_projects");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const newStatus = status as ProjectStatus;

    const { data: existing } = await supabase
      .from("projects")
      .select("status, project_number")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Project not found" };
    }

    if (
      !isValidProjectTransition(
        existing.status as ProjectStatus,
        newStatus
      )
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

    const { error } = await supabase
      .from("projects")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update project status error:", error);
      return { success: false, error: error.message };
    }

    if (newStatus === "commissioned" || newStatus === "handover_complete") {
      const { data: milestone } = await supabase
        .from("project_milestones")
        .select("id")
        .eq("project_id", validatedId)
        .eq("title", "Commissioning")
        .single();

      if (milestone) {
        await supabase
          .from("project_milestones")
          .update({
            is_completed: true,
            completed_at: new Date().toISOString(),
          })
          .eq("id", milestone.id);
      }
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "project_status_changed",
      entityType: "project",
      entityId: validatedId,
      details: { new_status: newStatus },
    });

    revalidatePath("/projects");
    revalidatePath(`/projects/${validatedId}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update project status error:", err);
    return { success: false, error: "Failed to update project status" };
  }
}

export async function deleteProjectAction(
  id: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_projects");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("projects")
      .select("project_number")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Project not found" };
    }

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete project error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "project_deleted",
      entityType: "project",
      entityId: validatedId,
      details: { project_number: existing.project_number },
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Delete project error:", err);
    return { success: false, error: "Failed to delete project" };
  }
}
