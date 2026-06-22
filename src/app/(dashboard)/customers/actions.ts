"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";

const uuidSchema = z.string().uuid("Invalid customer ID format");

const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  company_name: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  customer_type: z.string().min(1, "Customer type is required"),
  notes: z.string().optional(),
});

export type CustomerInput = z.infer<typeof customerSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createCustomerAction(input: CustomerInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "create_customers");
    const supabase = await createClient();

    const validated = customerSchema.parse(input);

    const insertData = {
      company_id: ctx.companyId,
      name: validated.name,
      company_name: validated.company_name || null,
      email: validated.email || null,
      phone: validated.phone || null,
      whatsapp: validated.whatsapp || null,
      address: validated.address || null,
      customer_type: validated.customer_type,
      notes: validated.notes || null,
      created_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("customers")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create customer error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "customer_created",
      entityType: "customer",
      entityId: data.id,
      details: { name: validated.name },
    });

    revalidatePath("/customers");
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    console.error("Create customer action error:", err);
    return { success: false, error: "Failed to create customer" };
  }
}

export async function deleteCustomerAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "delete_customers");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: customer, error: fetchError } = await supabase
      .from("customers")
      .select("id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (fetchError || !customer) {
      return { success: false, error: "Customer not found" };
    }

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete customer error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "customer_deleted",
      entityType: "customer",
      entityId: validatedId,
    });

    revalidatePath("/customers");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete customer action error:", err);
    return { success: false, error: "Failed to delete customer" };
  }
}

export async function updateCustomerAction(id: string, input: CustomerInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "edit_customers");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const validated = customerSchema.parse(input);

    const updateData = {
      name: validated.name,
      company_name: validated.company_name || null,
      email: validated.email || null,
      phone: validated.phone || null,
      whatsapp: validated.whatsapp || null,
      address: validated.address || null,
      customer_type: validated.customer_type,
      notes: validated.notes || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("customers")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update customer error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "customer_updated",
      entityType: "customer",
      entityId: validatedId,
      details: { name: validated.name },
    });

    revalidatePath("/customers");
    revalidatePath(`/customers/${validatedId}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    console.error("Update customer action error:", err);
    return { success: false, error: "Failed to update customer" };
  }
}
