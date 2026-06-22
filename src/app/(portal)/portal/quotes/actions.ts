"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requirePortalCustomer } from "@/lib/auth/portal-context";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { isValidQuoteTransition } from "@/lib/quotes/status";
import type { QuoteStatus } from "@/types/database";

const uuidSchema = z.string().uuid("Invalid ID format");

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function acceptPortalQuoteAction(
  id: string
): Promise<ActionResponse> {
  try {
    const ctx = await requirePortalCustomer();
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: quote, error: fetchError } = await supabase
      .from("quotes")
      .select("status, quote_number, company_id, customer_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .eq("customer_id", ctx.customerId)
      .single();

    if (fetchError || !quote) {
      return { success: false, error: "Quote not found" };
    }

    const currentStatus = quote.status as QuoteStatus;
    if (!isValidQuoteTransition(currentStatus, "accepted")) {
      const allowedFrom = ["sent", "viewed"];
      if (!allowedFrom.includes(currentStatus)) {
        return {
          success: false,
          error: `Quote cannot be accepted from status "${currentStatus}". Only sent or viewed quotes can be accepted.`,
        };
      }
      return {
        success: false,
        error: `Quote cannot be accepted from status "${currentStatus}".`,
      };
    }

    const { error: updateError } = await supabase
      .from("quotes")
      .update({
        status: "accepted",
        accepted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .eq("customer_id", ctx.customerId);

    if (updateError) {
      console.error("Accept quote error:", updateError);
      return { success: false, error: updateError.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "quote_accepted_by_customer_portal",
      entityType: "quote",
      entityId: validatedId,
      details: { quote_number: quote.quote_number },
    });

    revalidatePath("/portal/quotes");
    revalidatePath(`/portal/quotes/${validatedId}`);
    revalidatePath("/quotes");
    revalidatePath(`/quotes/${validatedId}`);
    revalidatePath("/dashboard");

    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Accept portal quote error:", err);
    return { success: false, error: "Failed to accept quote" };
  }
}
