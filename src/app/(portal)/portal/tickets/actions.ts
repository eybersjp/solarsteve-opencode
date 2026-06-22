"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requirePortalCustomer } from "@/lib/auth/portal-context";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { generateTicketNumber } from "@/lib/support/ticket-number";
import { createPortalTicketSchema, addPortalReplySchema } from "@/lib/support/validation";

export type { CreatePortalTicketInput, AddPortalReplyInput } from "@/lib/support/validation";

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

function formatZodErrors(err: z.ZodError): string {
  return err.issues.map((i) => i.message).join(", ");
}

export async function createPortalTicketAction(input: z.infer<typeof createPortalTicketSchema>): Promise<ActionResponse> {
  try {
    const ctx = await requirePortalCustomer();
    const supabase = await createClient();

    const validated = createPortalTicketSchema.parse(input);

    if (validated.project_id) {
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("id", validated.project_id)
        .eq("company_id", ctx.companyId)
        .eq("customer_id", ctx.customerId)
        .single();

      if (!project) {
        return { success: false, error: "Project not found" };
      }
    }

    const ticketNumber = await generateTicketNumber(ctx.companyId);

    const insertData = {
      company_id: ctx.companyId,
      customer_id: ctx.customerId,
      project_id: validated.project_id || null,
      ticket_number: ticketNumber,
      subject: validated.subject,
      description: validated.description,
      issue_category: validated.issue_category,
      priority: validated.priority,
      source: "portal",
      status: "new",
      created_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("support_tickets")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create portal ticket error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "portal_ticket_created",
      entityType: "ticket",
      entityId: data.id,
      details: { ticket_number: ticketNumber, subject: validated.subject, source: "portal" },
    });

    revalidatePath("/portal/tickets");
    revalidatePath("/support");
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Create portal ticket action error:", err);
    return { success: false, error: "Failed to submit ticket" };
  }
}

export async function addPortalTicketReplyAction(input: z.infer<typeof addPortalReplySchema>): Promise<ActionResponse> {
  try {
    const ctx = await requirePortalCustomer();
    const supabase = await createClient();

    const validated = addPortalReplySchema.parse(input);

    const { data: ticket } = await supabase
      .from("support_tickets")
      .select("id")
      .eq("id", validated.ticket_id)
      .eq("company_id", ctx.companyId)
      .eq("customer_id", ctx.customerId)
      .single();

    if (!ticket) {
      return { success: false, error: "Ticket not found" };
    }

    const replyData = {
      company_id: ctx.companyId,
      ticket_id: validated.ticket_id,
      author_id: ctx.userId,
      customer_id: ctx.customerId,
      body: validated.body,
      visibility: "customer",
    };

    const { data, error } = await supabase
      .from("support_ticket_replies")
      .insert(replyData)
      .select("id")
      .single();

    if (error) {
      console.error("Add portal reply error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "customer_reply_added",
      entityType: "ticket_reply",
      entityId: data.id,
      details: { ticket_id: validated.ticket_id },
    });

    revalidatePath("/portal/tickets");
    revalidatePath(`/portal/tickets/${validated.ticket_id}`);
    revalidatePath("/support");
    revalidatePath(`/support/${validated.ticket_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: formatZodErrors(err) };
    }
    console.error("Add portal reply error:", err);
    return { success: false, error: "Failed to add reply" };
  }
}
