import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type {
  Quote,
  QuoteItem,
  Lead,
  Customer,
  SystemDesign,
} from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface QuoteListData extends Quote {
  customers?: { id: string; name: string } | null;
  leads?: { id: string; first_name: string; last_name: string | null } | null;
  system_designs?: { id: string; system_type: string } | null;
  project?: { id: string; project_number: string } | null;
}

export interface QuoteDetail extends Quote {
  quote_items: QuoteItem[];
  customers?: Customer | null;
  leads?: Lead | null;
  system_designs?: SystemDesign | null;
  project?: { id: string; project_number: string; title: string } | null;
}

export interface QuoteFormOptions {
  customers: { id: string; name: string }[];
  leads: { id: string; name: string }[];
  designs: { id: string; label: string }[];
}

export async function getQuotesForCurrentCompany(
  params?: PaginationParams
): Promise<PaginatedResult<QuoteListData>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = params?.page || 1;
  const pageSize = params?.pageSize || 20;
  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("quotes")
    .select(
      "*, customers!quotes_customer_id_fkey(id, name), leads!quotes_lead_id_fkey(id, first_name, last_name), system_designs!quotes_design_id_fkey(id, system_type), project:project_id(id, project_number)",
      { count: "exact", head: false }
    )
    .eq("company_id", ctx.companyId);

  if (params?.search) {
    query = query.or(`quote_number.ilike.%${params.search}%`);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching quotes:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as QuoteListData[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getQuoteById(id: string): Promise<QuoteDetail | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quotes")
    .select(
      "*, customers!quotes_customer_id_fkey(*), leads!quotes_lead_id_fkey(*), system_designs!quotes_design_id_fkey(*), project:project_id(id, project_number, title)"
    )
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching quote:", error);
    return null;
  }

  const quote = data as QuoteDetail;

  const { data: items } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", id)
    .order("created_at", { ascending: true });

  return {
    ...quote,
    quote_items: (items as QuoteItem[]) || [],
  };
}

export async function getQuoteFormOptions(): Promise<QuoteFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [customersResult, leadsResult, designsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name")
      .eq("company_id", ctx.companyId)
      .order("name", { ascending: true }),
    supabase
      .from("leads")
      .select("id, first_name, last_name")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("system_designs")
      .select("id, system_type")
      .eq("company_id", ctx.companyId)
      .order("created_at", { ascending: false }),
  ]);

  return {
    customers: (customersResult.data || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
    leads: (leadsResult.data || []).map((l) => ({
      id: l.id,
      name: `${l.first_name}${l.last_name ? ` ${l.last_name}` : ""}`,
    })),
    designs: (designsResult.data || []).map((d) => ({
      id: d.id,
      label: d.system_type,
    })),
  };
}

export async function getQuoteItems(quoteId: string): Promise<QuoteItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", quoteId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching quote items:", error);
    return [];
  }

  return data as QuoteItem[];
}

export async function getQuoteByIdForCurrentCompany(
  id: string
): Promise<QuoteListData | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quotes")
    .select(
      "*, customers!quotes_customer_id_fkey(id, name), leads!quotes_lead_id_fkey(id, first_name, last_name), system_designs!quotes_design_id_fkey(id, system_type), project:project_id(id, project_number)"
    )
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching quote:", error);
    return null;
  }

  return data as QuoteListData;
}
