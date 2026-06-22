import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";

export interface KpiData {
  openLeads: number;
  sentQuotes: number;
  acceptedQuoteValue: number;
  activeProjects: number;
  openTasks: number;
  openTickets: number;
}

export interface StatusDistribution {
  status: string;
  count: number;
}

export interface RecentActivityItem {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
}

export interface DashboardData extends KpiData {
  totalLeads: number;
  newLeadsThisMonth: number;
  monthlyWonTotal: number;
  completedThisMonth: number;
  pipelineValue: number;
  wonLeads: number;
  overdueTasks: number;
  myTasks: number;
  urgentTickets: number;
  customerVisibleDocs: number;
  leadsByStatus: StatusDistribution[];
  projectsByStatus: StatusDistribution[];
  tasksByStatus: StatusDistribution[];
  quotesByStatus: StatusDistribution[];
  quoteRevenueByMonth: { month: string; year: number; value: number }[];
  supportByStatus: StatusDistribution[];
  recentActivity: RecentActivityItem[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const todayStr = now.toISOString().split("T")[0];

  const [
    { count: totalLeads },
    { count: newLeadsThisMonth },
    { count: activeProjects },
    { data: wonQuotes },
    { count: openTickets },
    { count: completedThisMonth },
    { data: leadsRaw },
    { data: projectsRaw },
    { data: activityRaw },
    { data: leadsOpenRaw },
    { count: sentQuotes },
    { data: acceptedQuoteValues },
    { data: pipelineValues },
    { data: tasksRaw },
    { data: supportTicketsRaw },
    { data: quoteRevenueRaw },
    { data: quotesRaw },
    { data: docsRaw },
  ] = await Promise.all([
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId),
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId).gte("created_at", firstOfMonth),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId).neq("status", "closed"),
    supabase.from("quotes").select("total_price").eq("company_id", ctx.companyId).eq("status", "accepted").gte("accepted_at", firstOfMonth),
    supabase.from("support_tickets").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId),
    supabase.from("projects").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId).in("status", ["commissioned", "handover_complete", "closed"]).gte("updated_at", firstOfMonth),
    supabase.from("leads").select("status").eq("company_id", ctx.companyId),
    supabase.from("projects").select("status").eq("company_id", ctx.companyId),
    supabase.from("activity_logs").select("id, action, entity_type, entity_id, created_at").eq("company_id", ctx.companyId).order("created_at", { ascending: false }).limit(10),
    supabase.from("leads").select("status").eq("company_id", ctx.companyId).not("status", "in", '("won","lost")'),
    supabase.from("quotes").select("*", { count: "exact", head: true }).eq("company_id", ctx.companyId).eq("status", "sent"),
    supabase.from("quotes").select("total_price").eq("company_id", ctx.companyId).eq("status", "accepted"),
    supabase.from("quotes").select("total_price").eq("company_id", ctx.companyId).in("status", ["draft", "sent", "viewed"]),
    supabase.from("project_tasks").select("status, due_date, assigned_to").eq("company_id", ctx.companyId),
    supabase.from("support_tickets").select("status, priority").eq("company_id", ctx.companyId),
    supabase.from("quotes").select("total_price, accepted_at").eq("company_id", ctx.companyId).eq("status", "accepted"),
    supabase.from("quotes").select("status").eq("company_id", ctx.companyId),
    supabase.from("documents").select("is_customer_visible").eq("company_id", ctx.companyId),
  ]);

  const monthlyWonTotal = (wonQuotes || []).reduce((sum: number, q: { total_price: number }) => sum + Number(q.total_price), 0);
  const acceptedQuoteValue = (acceptedQuoteValues || []).reduce((sum: number, q: { total_price: number }) => sum + Number(q.total_price), 0);
  const pipelineValue = (pipelineValues || []).reduce((sum: number, q: { total_price: number }) => sum + Number(q.total_price), 0);

  const statusCounts: Record<string, number> = {};
  for (const lead of (leadsRaw || []) as { status: string }[]) {
    statusCounts[lead.status] = (statusCounts[lead.status] || 0) + 1;
  }
  const leadsByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
  const wonLeads = statusCounts["won"] || 0;

  const projStatusCounts: Record<string, number> = {};
  for (const project of (projectsRaw || []) as { status: string }[]) {
    projStatusCounts[project.status] = (projStatusCounts[project.status] || 0) + 1;
  }
  const projectsByStatus = Object.entries(projStatusCounts).map(([status, count]) => ({ status, count }));

  const ticketStatusCounts: Record<string, number> = {};
  let urgentTickets = 0;
  for (const t of (supportTicketsRaw || []) as { status: string; priority: string }[]) {
    ticketStatusCounts[t.status] = (ticketStatusCounts[t.status] || 0) + 1;
    if (t.priority === "critical") urgentTickets++;
  }
  const supportByStatus = Object.entries(ticketStatusCounts).map(([status, count]) => ({ status, count }));

  const taskStatusCounts: Record<string, number> = {};
  let openTasks = 0;
  let overdueTasks = 0;
  let myTasks = 0;
  const taskTerminal = new Set(["done", "cancelled"]);
  for (const t of (tasksRaw || []) as { status: string; due_date: string | null; assigned_to: string | null }[]) {
    taskStatusCounts[t.status] = (taskStatusCounts[t.status] || 0) + 1;
    if (!taskTerminal.has(t.status)) {
      openTasks++;
      if (t.due_date && t.due_date < todayStr) overdueTasks++;
      if (t.assigned_to === ctx.userId) myTasks++;
    }
  }
  const tasksByStatus = Object.entries(taskStatusCounts).map(([status, count]) => ({ status, count }));

  const quoteStatusCounts: Record<string, number> = {};
  for (const q of (quotesRaw || []) as { status: string }[]) {
    quoteStatusCounts[q.status] = (quoteStatusCounts[q.status] || 0) + 1;
  }
  const quotesByStatus = Object.entries(quoteStatusCounts).map(([status, count]) => ({ status, count }));

  const customerVisibleDocs = (docsRaw || []).filter((d: { is_customer_visible: boolean }) => d.is_customer_visible).length;

  const monthMap: Record<string, { month: string; year: number; value: number }> = {};
  for (const q of (quoteRevenueRaw || []) as { total_price: number; accepted_at: string | null }[]) {
    if (!q.accepted_at) continue;
    const d = new Date(q.accepted_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap[key] || { month: d.toLocaleString("en-ZA", { month: "short" }), year: d.getFullYear(), value: 0 };
    entry.value += Number(q.total_price || 0);
    monthMap[key] = entry;
  }
  const quoteRevenueByMonth = Object.entries(monthMap).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);

  const openLeads = (leadsOpenRaw || []).length || totalLeads || 0;

  return {
    totalLeads: totalLeads || 0,
    newLeadsThisMonth: newLeadsThisMonth || 0,
    activeProjects: activeProjects || 0,
    monthlyWonTotal,
    openTickets: openTickets || 0,
    completedThisMonth: completedThisMonth || 0,
    openLeads,
    wonLeads,
    sentQuotes: sentQuotes || 0,
    acceptedQuoteValue,
    pipelineValue,
    openTasks,
    overdueTasks,
    myTasks,
    urgentTickets,
    customerVisibleDocs,
    leadsByStatus,
    projectsByStatus,
    tasksByStatus,
    quotesByStatus,
    quoteRevenueByMonth,
    supportByStatus,
    recentActivity: (activityRaw || []).map((a: { id: string; action: string; entity_type: string; entity_id: string | null; created_at: string }) => ({
      id: a.id, action: a.action, entity_type: a.entity_type, entity_id: a.entity_id, created_at: a.created_at,
    })),
  };
}
