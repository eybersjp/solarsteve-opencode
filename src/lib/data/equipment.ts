import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { Equipment, EquipmentCategory } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface EquipmentFormOptions {
  categories: { value: string; label: string }[];
}

export async function getEquipmentFormOptions(): Promise<EquipmentFormOptions> {
  const { EQUIPMENT_CATEGORIES } = await import("@/lib/constants");
  return {
    categories: EQUIPMENT_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
  };
}

export async function getEquipmentForCurrentCompany(params?: PaginationParams): Promise<PaginatedResult<Equipment>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = params?.page || 1;
  const pageSize = params?.pageSize || 20;

  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("equipment")
    .select("*", { count: "exact", head: false })
    .eq("company_id", ctx.companyId)
    .eq("is_active", true);

  if (params?.search) {
    query = query.or(
      `brand.ilike.%${params.search}%,model.ilike.%${params.search}%,supplier.ilike.%${params.search}%`
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching equipment:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as Equipment[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getEquipmentByIdForCurrentCompany(id: string): Promise<Equipment | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching equipment:", error);
    return null;
  }

  return data as Equipment;
}

export async function getEquipmentByCategory(category: EquipmentCategory): Promise<Equipment[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("is_active", true)
    .eq("category", category)
    .order("brand", { ascending: true });

  if (error) {
    console.error("Error fetching equipment by category:", error);
    return [];
  }

  return (data as Equipment[]) || [];
}

export async function getEquipmentByType(equipmentType: string): Promise<Equipment[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("is_active", true)
    .eq("category", equipmentType)
    .order("brand", { ascending: true });

  if (error) {
    console.error("Error fetching equipment by type:", error);
    return [];
  }

  return (data as Equipment[]) || [];
}

export async function getActiveEquipmentForCurrentCompany(): Promise<Equipment[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("equipment")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("is_active", true)
    .order("brand", { ascending: true });

  if (error) {
    console.error("Error fetching active equipment:", error);
    return [];
  }

  return (data as Equipment[]) || [];
}
