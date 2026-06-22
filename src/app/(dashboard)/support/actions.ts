"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { generateTicketNumber } from "@/lib/support/ticket-number";
import { canTransitionTicketStatus } from "@/lib/support/status";
import {
  createTicketSchema,
  updateTicketSchema,
  assignTicketSchema,
  updateTicketStatusSchema,
  addReplySchema,
} from "@/lib/support/validation";

export type { CreateTicketInput, UpdateTicketInput, AssignTicketInput, UpdateTicketStatusInput, AddReplyInput } from "@/lib/support/validation";

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

function formatZodErrors(err: z.ZodError): string {
  return err.issues.map((i) => i.message).join(", ");
}

export async function createTicketAction(input: z.infer<typeof createTicketSchema>): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_support");
    const supabase = await createClient();

    const validated = createTicketSchema.parse(input);

    const { data: customer } = validated.customer_id
      ? await supabase
          .from("customers")
          .select("id")
          .eq("id", validated.customer_id)
          .eq("company_id", ctx.companyId)
          .single()
      : { data: null };
    if (validated.customer_id && !customer) {
      return { success: false, error: "Customer not found in your company" };
    }

    if (validated.project_id) {
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("id", validated.project_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!project) {
        return { success: false, error: "Project not found in your company" };
      }
    }

    const ticketNumber = await generateTicketNumber(ctx.companyId);

    const insertData = {
      company_id: ctx.companyId,
      customer_id: validated.customer_id || null,
      project_id: validated.project_id || null,
      ticket_number: ticketNumber,
      subject: validated.subject,
      description: validated.description,
      issue_category: validated.issue_category,
      priority: validated.priority,
      source: "internal",
      status: "new",
      created_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("support_tickets")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create ticket error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "ticket_created",
      entityType: "ticket",
      entityId: data.id,
      details: { ticket_number: ticketNumber, subject: validated.subject, category: validated.issue_category },
    });

    revalidatePath("/support");
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Create ticket action error:", err);
    return { success: false, error: "Failed to create ticket" };
  }
}

export async function updateTicketAction(id: string, input: z.infer<typeof updateTicketSchema>): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_support");
    const supabase = await createClient();

    const validated = updateTicketSchema.parse(input);

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (validated.subject !== undefined) updateData.subject = validated.subject;
    if (validated.description !== undefined) updateData.description = validated.description;
    if (validated.issue_category !== undefined) updateData.issue_category = validated.issue_category;
    if (validated.priority !== undefined) updateData.priority = validated.priority;

    const { error } = await supabase
      .from("support_tickets")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update ticket error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "ticket_updated",
      entityType: "ticket",
      entityId: id,
      details: { updated_fields: Object.keys(updateData) },
    });

    revalidatePath("/support");
    revalidatePath(`/support/${id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Update ticket error:", err);
    return { success: false, error: "Failed to update ticket" };
  }
}

export async function assignTicketAction(id: string, assignedTo: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_support");
    const supabase = await createClient();

    assignTicketSchema.parse({ assigned_to: assignedTo });

    const { data: member } = await supabase
      .from("company_members")
      .select("user_id")
      .eq("user_id", assignedTo)
      .eq("company_id", ctx.companyId)
      .eq("is_active", true)
      .single();

    if (!member) {
      return { success: false, error: "User is not an active member of your company" };
    }

    const { data: currentTicket } = await supabase
      .from("support_tickets")
      .select("status")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .single();

    if (!currentTicket) {
      return { success: false, error: "Ticket not found" };
    }

    const updateData: Record<string, unknown> = {
      assigned_to: assignedTo,
      updated_at: new Date().toISOString(),
    };

    if (currentTicket.status === "new") {
      updateData.status = "assigned";
    }

    const { error } = await supabase
      .from("support_tickets")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Assign ticket error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "ticket_assigned",
      entityType: "ticket",
      entityId: id,
      details: { assigned_to: assignedTo },
    });

    revalidatePath("/support");
    revalidatePath(`/support/${id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Assign ticket error:", err);
    return { success: false, error: "Failed to assign ticket" };
  }
}

export async function updateTicketStatusAction(id: string, status: string, resolution?: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_support");
    const supabase = await createClient();

    updateTicketStatusSchema.parse({ status, resolution });

    const { data: currentTicket } = await supabase
      .from("support_tickets")
      .select("status")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .single();

    if (!currentTicket) {
      return { success: false, error: "Ticket not found" };
    }

    const fromStatus = currentTicket.status as import("@/types/database").TicketStatus;
    const toStatus = status as import("@/types/database").TicketStatus;

    if (!canTransitionTicketStatus(fromStatus, toStatus)) {
      return { success: false, error: `Cannot transition ticket from '${fromStatus}' to '${status}'` };
    }

    const updateData: Record<string, string | null> = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === "resolved") {
      updateData.resolved_at = new Date().toISOString();
    }
    if (status === "closed") {
      updateData.closed_at = new Date().toISOString();
    }
    if (resolution) {
      updateData.resolution = resolution;
    }

    const { error } = await supabase
      .from("support_tickets")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update ticket status error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "ticket_status_changed",
      entityType: "ticket",
      entityId: id,
      details: { from: fromStatus, to: toStatus },
    });

    revalidatePath("/support");
    revalidatePath(`/support/${id}`);
    revalidatePath("/portal/tickets");
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Update ticket status error:", err);
    return { success: false, error: "Failed to update ticket status" };
  }
}

export async function addTicketReplyAction(input: z.infer<typeof addReplySchema>): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_support");
    const supabase = await createClient();

    const validated = addReplySchema.parse(input);

    const { data: ticket } = await supabase
      .from("support_tickets")
      .select("id, customer_id")
      .eq("id", validated.ticket_id)
      .eq("company_id", ctx.companyId)
      .single();

    if (!ticket) {
      return { success: false, error: "Ticket not found" };
    }

    const replyData = {
      company_id: ctx.companyId,
      ticket_id: validated.ticket_id,
      author_id: ctx.userId,
      customer_id: null,
      body: validated.body,
      visibility: validated.visibility,
    };

    const { data, error } = await supabase
      .from("support_ticket_replies")
      .insert(replyData)
      .select("id")
      .single();

    if (error) {
      console.error("Add reply error:", error);
      return { success: false, error: error.message };
    }

    const actionType = validated.visibility === "internal" ? "internal_note_added" : "ticket_reply_added";

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: actionType,
      entityType: "ticket_reply",
      entityId: data.id,
      details: { ticket_id: validated.ticket_id, visibility: validated.visibility },
    });

    revalidatePath("/support");
    revalidatePath(`/support/${validated.ticket_id}`);
    if (validated.visibility === "customer") {
      revalidatePath("/portal/tickets");
      revalidatePath(`/portal/tickets/${validated.ticket_id}`);
    }
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Add reply error:", err);
    return { success: false, error: "Failed to add reply" };
  }
}
