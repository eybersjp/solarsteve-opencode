import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { ProjectTask, TaskStatus, TaskPriority } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export type TaskWithProject = ProjectTask & {
  projects?: { id: string; title: string; customers?: { id: string; name: string } | null } | null;
  users?: { id: string; full_name: string } | null;
  customers?: { id: string; name: string } | null;
  creators?: { id: string; full_name: string } | null;
};

export interface TaskFilters {
  project_id?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigned_to?: string;
  overdue?: boolean;
  my_tasks?: boolean;
  search?: string;
}

export interface TaskFormOptions {
  projects: { id: string; title: string }[];
  members: { id: string; full_name: string }[];
  statuses: { value: TaskStatus; label: string; color: string }[];
  priorities: { value: TaskPriority; label: string; color: string }[];
}

export interface TeamWorkloadEntry {
  userId: string;
  fullName: string;
  todo: number;
  in_progress: number;
  waiting: number;
  blocked: number;
  done: number;
  total: number;
}

export async function getTasksForCompany(filters?: TaskFilters & PaginationParams): Promise<PaginatedResult<TaskWithProject>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("project_tasks")
    .select("*, projects!inner(id, title, customers!projects_customer_id_fkey(id, name)), users(id, full_name), creators:users!project_tasks_created_by_fkey(id, full_name)", { count: "exact", head: false })
    .eq("company_id", ctx.companyId);

  if (filters?.project_id) {
    query = query.eq("project_id", filters.project_id);
  }

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.priority) {
    query = query.eq("priority", filters.priority);
  }

  if (filters?.assigned_to) {
    query = query.eq("assigned_to", filters.assigned_to);
  }

  if (filters?.my_tasks) {
    query = query.eq("assigned_to", ctx.userId);
  }

  if (filters?.overdue) {
    query = query.lt("due_date", new Date().toISOString().split("T")[0]).not("status", "in", '("done","cancelled")');
  }

  if (filters?.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
    );
  }

  query = query
    .order("status", { ascending: true })
    .order("due_date", { ascending: true })
    .order("created_at", { ascending: false })
    .range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error("Error fetching tasks:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  return {
    data: (data as TaskWithProject[]) || [],
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getTaskById(id: string): Promise<TaskWithProject | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("project_tasks")
    .select("*, projects!inner(id, title, customers!projects_customer_id_fkey(id, name)), users(id, full_name), creators:users!project_tasks_created_by_fkey(id, full_name)")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching task:", error);
    return null;
  }

  return data as TaskWithProject;
}

export async function getTasksForProject(projectId: string): Promise<ProjectTask[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("company_id", ctx.companyId)
    .single();

  if (!project) {
    return [];
  }

  const { data, error } = await supabase
    .from("project_tasks")
    .select("*")
    .eq("project_id", projectId)
    .eq("company_id", ctx.companyId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching project tasks:", error);
    return [];
  }

  return data as ProjectTask[];
}

export async function getTaskFormOptions(): Promise<TaskFormOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { TASK_STATUSES, TASK_PRIORITIES } = await import("@/lib/constants");

  const [projectsResult, membersResult, usersResult] = await Promise.all([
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

  return {
    projects: (projectsResult.data || []).map((p) => ({ id: p.id, title: p.title })),
    members,
    statuses: TASK_STATUSES,
    priorities: TASK_PRIORITIES,
  };
}

export async function getMyTasks(params?: PaginationParams): Promise<PaginatedResult<TaskWithProject>> {
  return getTasksForCompany({ ...params, my_tasks: true });
}

export async function getTeamWorkload(): Promise<TeamWorkloadEntry[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("project_tasks")
    .select("assigned_to, status")
    .eq("company_id", ctx.companyId);

  if (error) {
    console.error("Error fetching workload:", error);
    return [];
  }

  const { data: members } = await supabase
    .from("company_members")
    .select("user_id")
    .eq("company_id", ctx.companyId)
    .eq("is_active", true);

  const { data: allUsers } = await supabase
    .from("users")
    .select("id, full_name");

  const activeUserIds = new Set((members || []).map((m: { user_id: string }) => m.user_id));
  const memberNames = new Map<string, string>();
  for (const u of (allUsers || []) as { id: string; full_name: string }[]) {
    if (activeUserIds.has(u.id)) {
      memberNames.set(u.id, u.full_name);
    }
  }

  const workloadMap = new Map<string, { todo: number; in_progress: number; waiting: number; blocked: number; done: number }>();

  for (const task of (tasks || []) as { assigned_to: string | null; status: string }[]) {
    if (!task.assigned_to) continue;
    if (!workloadMap.has(task.assigned_to)) {
      workloadMap.set(task.assigned_to, { todo: 0, in_progress: 0, waiting: 0, blocked: 0, done: 0 });
    }
    const entry = workloadMap.get(task.assigned_to)!;
    const status = task.status as keyof typeof entry;
    if (status in entry) {
      entry[status] += 1;
    }
  }

  const result: TeamWorkloadEntry[] = [];
  for (const [userId, counts] of workloadMap) {
    const total = counts.todo + counts.in_progress + counts.waiting + counts.blocked + counts.done;
    result.push({
      userId,
      fullName: memberNames.get(userId) || "Unknown",
      ...counts,
      total,
    });
  }

  result.sort((a, b) => b.total - a.total);

  return result;
}

export const getTasksForCurrentCompany = getTasksForCompany;
export const getTaskByIdForCurrentCompany = getTaskById;
