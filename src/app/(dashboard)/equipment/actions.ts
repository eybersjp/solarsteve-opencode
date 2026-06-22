"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";

const equipmentSchema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  category: z.string().min(1, "Category is required"),
  size_rating: z.string().optional().nullable(),
  cost_price: z.union([z.number().min(0, "Cost price cannot be negative"), z.null()]).optional().nullable(),
  selling_price: z.union([z.number().min(0, "Selling price cannot be negative"), z.null()]).optional().nullable(),
  supplier: z.string().optional().nullable(),
  datasheet_url: z.string().optional().nullable(),
  warranty_period: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type EquipmentInput = z.infer<typeof equipmentSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createEquipmentAction(input: EquipmentInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_equipment");
    const supabase = await createClient();

    const validated = equipmentSchema.parse(input);

    const insertData = {
      company_id: ctx.companyId,
      brand: validated.brand,
      model: validated.model,
      category: validated.category,
      size_rating: validated.size_rating || null,
      cost_price: validated.cost_price || null,
      selling_price: validated.selling_price || null,
      supplier: validated.supplier || null,
      datasheet_url: validated.datasheet_url || null,
      warranty_period: validated.warranty_period || null,
      notes: validated.notes || null,
    };

    const { data, error } = await supabase
      .from("equipment")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create equipment error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "equipment_created",
      entityType: "equipment",
      entityId: data.id,
      details: { brand: validated.brand, model: validated.model },
    });

    revalidatePath("/equipment");
    revalidatePath("/system-designs");
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    console.error("Create equipment action error:", err);
    return { success: false, error: "Failed to create equipment" };
  }
}

export async function updateEquipmentAction(id: string, input: EquipmentInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_equipment");
    const supabase = await createClient();

    const validated = equipmentSchema.parse(input);

    const updateData = {
      brand: validated.brand,
      model: validated.model,
      category: validated.category,
      size_rating: validated.size_rating || null,
      cost_price: validated.cost_price || null,
      selling_price: validated.selling_price || null,
      supplier: validated.supplier || null,
      datasheet_url: validated.datasheet_url || null,
      warranty_period: validated.warranty_period || null,
      notes: validated.notes || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("equipment")
      .update(updateData)
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update equipment error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "equipment_updated",
      entityType: "equipment",
      entityId: id,
      details: { brand: validated.brand, model: validated.model },
    });

    revalidatePath("/equipment");
    revalidatePath(`/equipment/${id}`);
    revalidatePath("/system-designs");
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    console.error("Update equipment action error:", err);
    return { success: false, error: "Failed to update equipment" };
  }
}

export async function archiveEquipmentAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_equipment");
    const supabase = await createClient();

    const { error } = await supabase
      .from("equipment")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Archive equipment error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "equipment_archived",
      entityType: "equipment",
      entityId: id,
    });

    revalidatePath("/equipment");
    revalidatePath("/dashboard");
    return { success: true, data: { id } };
  } catch (err) {
    console.error("Archive equipment action error:", err);
    return { success: false, error: "Failed to archive equipment" };
  }
}

export async function deleteEquipmentAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_equipment");
    const supabase = await createClient();

    const { error } = await supabase
      .from("equipment")
      .delete()
      .eq("id", id)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete equipment error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "equipment_deleted",
      entityType: "equipment",
      entityId: id,
    });

    revalidatePath("/equipment");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    console.error("Delete equipment action error:", err);
    return { success: false, error: "Failed to delete equipment" };
  }
}

export async function archiveEquipmentFormAction(formData: FormData): Promise<void> {
  const id = formData.get("id") as string;
  if (!id) return;
  await archiveEquipmentAction(id);
}
