import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type {
  Project,
  ProjectTask,
  ProjectMilestone,
  Customer,
  Quote,
} from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface ProjectListData extends Project {
  customers?: { id: string; name: string } | null;
  quotes?: { id: string; quote_number: string } | null;
}

export interface ProjectDetail extends Project {
  customers?: Customer | null;
  quotes?: Quote | null;
  project_tasks: ProjectTask[];
  project_milestones: ProjectMilestone[];
}

export interface ProjectFormOptions {
  customers: { id: string; name: string }[];
  quotes: { id: string; quote_number: string }[];
  leads: { id: string; name: string }[];
}

export async function getProjectsForCurrentCompany(
  params?: PaginationParams
): Promise<PaginatedResult<ProjectListData>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = params?.page || 1;
  const pageSize = params?.pageSize || 20;
  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("projects")
    .select(
      "*, customers!projects_customer_id_fkey(id, name), quotes!projects_quote_id_fkey(id, quote_number)",
      { count: "exact", head: false }
    )
    .eq("company_id", ctx.companyId);

  if (params?.search) {
    query = query.or(
      `title.ilike.%${params.search}%,project_number.ilike.%${params.search}%,site_address.ilike.%${params.search}%`
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching projects:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as ProjectListData[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getProjectById(
  id: string
): Promise<ProjectDetail | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      "*, customers!projects_customer_id_fkey(*), quotes!projects_quote_id_fkey(*)"
    )
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching project:", error);
    return null;
  }

  const project = data as ProjectDetail;

  const [tasksResult, milestonesResult] = await Promise.all([
    supabase
      .from("project_tasks")
      .select("*")
      .eq("project_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("project_milestones")
      .select("*")
      .eq("project_id", id)
      .order("created_at", { ascending: true }),
  ]);

  return {
    ...project,
    project_tasks: (tasksResult.data as ProjectTask[]) || [],
    project_milestones: (milestonesResult.data as ProjectMilestone[]) || [],
  };
}

export async function getProjectFormOptions(): Promise<ProjectFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [customersResult, quotesResult, leadsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name")
      .eq("company_id", ctx.companyId)
      .order("name", { ascending: true }),
    supabase
      .from("quotes")
      .select("id, quote_number")
      .eq("company_id", ctx.companyId)
      .eq("status", "accepted")
      .is("project_id", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("leads")
      .select("id, first_name, last_name")
      .eq("company_id", ctx.companyId)
      .eq("status", "won")
      .order("created_at", { ascending: false }),
  ]);

  return {
    customers: (customersResult.data || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
    quotes: (quotesResult.data || []).map((q) => ({
      id: q.id,
      quote_number: q.quote_number,
    })),
    leads: (leadsResult.data || []).map((l) => ({
      id: l.id,
      name: `${l.first_name}${l.last_name ? ` ${l.last_name}` : ""}`,
    })),
  };
}

export async function getProjectTasks(
  projectId: string
): Promise<ProjectTask[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("project_tasks")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching project tasks:", error);
    return [];
  }

  return data as ProjectTask[];
}

export async function getProjectMilestones(
  projectId: string
): Promise<ProjectMilestone[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("project_milestones")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching project milestones:", error);
    return [];
  }

  return data as ProjectMilestone[];
}

export async function getProjectByIdForCurrentCompany(
  id: string
): Promise<ProjectListData | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select(
      "*, customers!projects_customer_id_fkey(id, name), quotes!projects_quote_id_fkey(id, quote_number)"
    )
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching project:", error);
    return null;
  }

  return data as ProjectListData;
}
