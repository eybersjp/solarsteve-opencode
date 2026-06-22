import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePortalCustomer } from "@/lib/auth/portal-context";
import type { SupportTicket, TicketStatus, TicketCategory } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export type TicketWithRelations = SupportTicket & {
  customers?: { id: string; name: string } | null;
  projects?: { id: string; title: string } | null;
  users?: { id: string; full_name: string } | null;
};

export type TicketReply = {
  id: string;
  company_id: string;
  ticket_id: string;
  author_id: string | null;
  customer_id: string | null;
  body: string;
  visibility: string;
  created_at: string;
  updated_at: string;
  users?: { id: string; full_name: string } | null;
};

export type TicketDetail = TicketWithRelations & {
  replies: TicketReply[];
  created_by_user?: { id: string; full_name: string } | null;
};

export interface TicketFilters extends PaginationParams {
  status?: TicketStatus;
  priority?: string;
  category?: TicketCategory;
  assigned_to?: string;
  customer_id?: string;
  project_id?: string;
  search?: string;
}

export interface TicketFormOptions {
  customers: { id: string; name: string }[];
  projects: { id: string; title: string }[];
  members: { id: string; full_name: string }[];
  statuses: { value: string; label: string; color: string }[];
  priorities: { value: string; label: string; color: string }[];
  categories: { value: string; label: string }[];
}

export async function getTicketsForCompany(filters?: TicketFilters & PaginationParams): Promise<PaginatedResult<TicketWithRelations>> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("support_tickets")
    .select("*, customers!support_tickets_customer_id_fkey(id, name), projects!support_tickets_project_id_fkey(id, title), users!support_tickets_assigned_to_fkey(id, full_name)", { count: "exact", head: false })
    .eq("company_id", ctx.companyId);

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }
  if (filters?.priority) {
    query = query.eq("priority", filters.priority);
  }
  if (filters?.category) {
    query = query.eq("issue_category", filters.category);
  }
  if (filters?.assigned_to) {
    query = query.eq("assigned_to", filters.assigned_to);
  }
  if (filters?.customer_id) {
    query = query.eq("customer_id", filters.customer_id);
  }
  if (filters?.project_id) {
    query = query.eq("project_id", filters.project_id);
  }
  if (filters?.search) {
    query = query.or(
      `ticket_number.ilike.%${filters.search}%,subject.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
    );
  }

  const { data, error, count } = await query
    .order("status", { ascending: true })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching tickets:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as unknown as TicketWithRelations[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getTicketsForCurrentCompany(params?: PaginationParams): Promise<PaginatedResult<TicketWithRelations>> {
  return getTicketsForCompany(params);
}

export async function getTicketById(id: string): Promise<TicketDetail | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*, customers!support_tickets_customer_id_fkey(id, name), projects!support_tickets_project_id_fkey(id, title), users!support_tickets_assigned_to_fkey(id, full_name), created_by_user:users!support_tickets_created_by_fkey(id, full_name)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error || !data) {
    console.error("Error fetching ticket:", error);
    return null;
  }

  const ticket = data as unknown as TicketDetail;

  const { data: replies, error: repliesError } = await supabase
    .from("support_ticket_replies")
    .select("*, users!support_ticket_replies_author_id_fkey(id, full_name)")
    .eq("ticket_id", id)
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: true });

  if (!repliesError) {
    ticket.replies = (replies as unknown as TicketReply[]) || [];
  } else {
    ticket.replies = [];
  }

  return ticket;
}

export async function getTicketByIdForCurrentCompany(id: string): Promise<TicketWithRelations | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*, customers!support_tickets_customer_id_fkey(id, name), projects!support_tickets_project_id_fkey(id, title), users!support_tickets_assigned_to_fkey(id, full_name)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching ticket:", error);
    return null;
  }

  return data as unknown as TicketWithRelations;
}

export async function getTicketFormOptions(): Promise<TicketFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [customersResult, projectsResult, membersResult, usersResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name")
      .eq("company_id", ctx.companyId)
      .order("name", { ascending: true }),
    supabase
      .from("projects")
      .select("id, title")
      .eq("company_id", ctx.companyId)
      .order("title", { ascending: true }),
    supabase
      .from("company_members")
      .select("user_id")
      .eq("company_id", ctx.companyId)
      .eq("is_active", true),
    supabase
      .from("users")
      .select("id, full_name"),
  ]);

  const activeUserIds = new Set((membersResult.data || []).map((m: { user_id: string }) => m.user_id));
  const members = ((usersResult.data || []) as { id: string; full_name: string }[])
    .filter((u) => activeUserIds.has(u.id))
    .map((u) => ({ id: u.id, full_name: u.full_name }));

  const { TICKET_STATUSES, TASK_PRIORITIES, TICKET_CATEGORIES } = await import("@/lib/constants");

  return {
    customers: (customersResult.data || []).map((c: { id: string; name: string }) => ({ id: c.id, name: c.name })),
    projects: (projectsResult.data || []).map((p: { id: string; title: string }) => ({ id: p.id, title: p.title })),
    members,
    statuses: TICKET_STATUSES,
    priorities: TASK_PRIORITIES,
    categories: TICKET_CATEGORIES,
  };
}

export async function getPortalTickets(): Promise<TicketWithRelations[]> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*, projects!support_tickets_project_id_fkey(id, title)")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching portal tickets:", error);
    return [];
  }

  return (data as unknown as TicketWithRelations[]) || [];
}

export async function getPortalTicketById(id: string): Promise<(TicketWithRelations & { replies: TicketReply[] }) | null> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*, projects!support_tickets_project_id_fkey(id, title)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .single();

  if (error || !data) {
    return null;
  }

  const ticket = data as unknown as TicketWithRelations;

  const { data: replies, error: repliesError } = await supabase
    .from("support_ticket_replies")
    .select("*, users!support_ticket_replies_author_id_fkey(id, full_name)")
    .eq("ticket_id", id)
    .eq("company_id", ctx.companyId)
    .eq("visibility", "customer")
    .order("created_at", { ascending: true });

  return {
    ...ticket,
    replies: (!repliesError ? (replies as unknown as TicketReply[]) : []) || [],
  };
}
