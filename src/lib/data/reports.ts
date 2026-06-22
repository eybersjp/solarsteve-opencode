import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { getDateRangeISO, type DateRangeInput } from "@/lib/reports/date-range";

export interface SalesPipelineReport {
  totalLeads: number;
  openLeads: number;
  wonCount: number;
  lostCount: number;
  conversionRate: number;
  byStatus: { status: string; count: number }[];
}

export interface QuoteConversionReport {
  totalQuotes: number;
  draftCount: number;
  sentCount: number;
  viewedCount: number;
  acceptedCount: number;
  rejectedCount: number;
  expiredCount: number;
  acceptanceRate: number;
  rejectionRate: number;
  averageValue: number;
  totalValue: number;
  byStatus: { status: string; count: number; totalValue: number }[];
}

export interface RevenueReport {
  totalAcceptedValue: number;
  averageAcceptedValue: number;
  pipelineValue: number;
  byMonth: { month: string; year: number; value: number; count: number }[];
}

export interface SalesRepReport {
  supported: boolean;
  reps: {
    userId: string;
    fullName: string;
    leadCount: number;
    wonCount: number;
    quoteCount: number;
    acceptedQuoteValue: number;
  }[];
}

export interface ProjectPipelineReport {
  totalProjects: number;
  activeCount: number;
  completedCount: number;
  cancelledCount: number;
  byStatus: { status: string; count: number }[];
}

export interface ProjectCompletionReport {
  supported: boolean;
  totalCompleted: number;
  onTimeCount: number;
  delayedCount: number;
  onTimeRate: number;
}

export interface SurveyToQuoteReport {
  supported: boolean;
  surveysWithQuotes: number;
  totalSurveys: number;
  conversionRate: number;
}

export interface EquipmentPopularityReport {
  supported: boolean;
  items: {
    description: string;
    category: string;
    quantity: number;
    quoteCount: number;
  }[];
}

export interface SupportReport {
  totalTickets: number;
  openTickets: number;
  resolvedCount: number;
  byStatus: { status: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byPriority: { priority: string; count: number }[];
  averageResolutionHours: number | null;
  technicianPerformance: { userId: string; fullName: string; resolvedCount: number; averageHours: number }[];
}

export interface TaskReport {
  totalTasks: number;
  openTasks: number;
  overdueTasks: number;
  completedTasks: number;
  myTasks: number;
  byStatus: { status: string; count: number }[];
  byPriority: { priority: string; count: number }[];
}

export interface DocumentReport {
  totalDocuments: number;
  customerVisibleCount: number;
  byEntityType: { entityType: string; count: number }[];
  totalSizeBytes: number | null;
}

export interface ReportsOverview {
  salesPipeline: SalesPipelineReport;
  quoteConversion: QuoteConversionReport;
  revenue: RevenueReport;
  salesRepPerformance: SalesRepReport;
  projectPipeline: ProjectPipelineReport;
  projectCompletion: ProjectCompletionReport;
  surveyToQuote: SurveyToQuoteReport;
  equipmentPopularity: EquipmentPopularityReport;
  support: SupportReport;
  task: TaskReport;
  document: DocumentReport;
}

export async function getSalesPipelineReport(range?: DateRangeInput): Promise<SalesPipelineReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("leads").select("status").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: leads, error } = await query;

  if (error || !leads) {
    console.error("Error fetching sales pipeline:", error);
    return { totalLeads: 0, openLeads: 0, wonCount: 0, lostCount: 0, conversionRate: 0, byStatus: [] };
  }

  const statusCounts: Record<string, number> = {};
  let wonCount = 0;
  let lostCount = 0;

  for (const lead of leads) {
    const s = lead.status;
    statusCounts[s] = (statusCounts[s] || 0) + 1;
    if (s === "won") wonCount++;
    if (s === "lost") lostCount++;
  }

  const totalLeads = leads.length;
  const openLeads = totalLeads - wonCount - lostCount;
  const closedCount = wonCount + lostCount;
  const conversionRate = closedCount > 0 ? wonCount / closedCount : 0;

  const byStatus = Object.entries(statusCounts)
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);

  return { totalLeads, openLeads, wonCount, lostCount, conversionRate, byStatus };
}

export async function getQuoteConversionReport(range?: DateRangeInput): Promise<QuoteConversionReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("quotes").select("status, total_price").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: quotes, error } = await query;

  if (error || !quotes) {
    console.error("Error fetching quote conversion:", error);
    return {
      totalQuotes: 0, draftCount: 0, sentCount: 0, viewedCount: 0,
      acceptedCount: 0, rejectedCount: 0, expiredCount: 0,
      acceptanceRate: 0, rejectionRate: 0, averageValue: 0, totalValue: 0, byStatus: [],
    };
  }

  const statusCounts: Record<string, { count: number; totalValue: number }> = {};
  let totalValue = 0;

  for (const q of quotes) {
    const s = q.status;
    const current = statusCounts[s] || { count: 0, totalValue: 0 };
    current.count++;
    current.totalValue += Number(q.total_price) || 0;
    statusCounts[s] = current;
    totalValue += Number(q.total_price) || 0;
  }

  const draftCount = statusCounts["draft"]?.count || 0;
  const sentCount = statusCounts["sent"]?.count || 0;
  const viewedCount = statusCounts["viewed"]?.count || 0;
  const acceptedCount = statusCounts["accepted"]?.count || 0;
  const rejectedCount = statusCounts["rejected"]?.count || 0;
  const expiredCount = statusCounts["expired"]?.count || 0;

  const totalQuotes = quotes.length;
  const decidedCount = acceptedCount + rejectedCount;
  const acceptanceRate = decidedCount > 0 ? acceptedCount / decidedCount : 0;
  const rejectionRate = decidedCount > 0 ? rejectedCount / decidedCount : 0;
  const averageValue = acceptedCount > 0 ? totalValue / totalQuotes : 0;

  const byStatus = Object.entries(statusCounts)
    .map(([status, data]) => ({ status, count: data.count, totalValue: data.totalValue }))
    .sort((a, b) => b.count - a.count);

  return {
    totalQuotes, draftCount, sentCount, viewedCount,
    acceptedCount, rejectedCount, expiredCount,
    acceptanceRate, rejectionRate, averageValue, totalValue, byStatus,
  };
}

export async function getRevenueReport(range?: DateRangeInput): Promise<RevenueReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let acceptedQuery = supabase.from("quotes").select("total_price, accepted_at").eq("company_id", ctx.companyId).eq("status", "accepted");
  if (dateFilter) {
    acceptedQuery = acceptedQuery.gte("accepted_at", dateFilter.start).lte("accepted_at", dateFilter.end);
  }

  const { data: accepted, error: acceptedError } = await acceptedQuery;

  const pipelineQuery = supabase.from("quotes").select("total_price").eq("company_id", ctx.companyId).in("status", ["draft", "sent", "viewed"]);
  const { data: pipeline, error: pipelineError } = await pipelineQuery;

  if (acceptedError || pipelineError) {
    console.error("Error fetching revenue report:", acceptedError || pipelineError);
    return { totalAcceptedValue: 0, averageAcceptedValue: 0, pipelineValue: 0, byMonth: [] };
  }

  const acceptedQuotes = accepted || [];
  const totalAcceptedValue = acceptedQuotes.reduce((sum, q) => sum + Number(q.total_price || 0), 0);
  const averageAcceptedValue = acceptedQuotes.length > 0 ? totalAcceptedValue / acceptedQuotes.length : 0;
  const pipelineValue = (pipeline || []).reduce((sum, q) => sum + Number(q.total_price || 0), 0);

  const monthMap: Record<string, { month: string; year: number; value: number; count: number }> = {};

  for (const q of acceptedQuotes) {
    if (!q.accepted_at) continue;
    const d = new Date(q.accepted_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap[key] || {
      month: d.toLocaleString("en-ZA", { month: "short" }),
      year: d.getFullYear(),
      value: 0,
      count: 0,
    };
    entry.value += Number(q.total_price || 0);
    entry.count++;
    monthMap[key] = entry;
  }

  const byMonth = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);

  return { totalAcceptedValue, averageAcceptedValue, pipelineValue, byMonth };
}

export async function getSalesRepPerformanceReport(range?: DateRangeInput): Promise<SalesRepReport> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("company_members")
    .select("user_id")
    .eq("company_id", ctx.companyId)
    .eq("is_active", true);

  if (!members || members.length === 0) {
    return { supported: true, reps: [] };
  }

  const userIds = members.map((m: { user_id: string }) => m.user_id);

  const { data: users } = await supabase.from("users").select("id, full_name").in("id", userIds);

  const userNames = new Map<string, string>();
  for (const u of (users || []) as { id: string; full_name: string }[]) {
    userNames.set(u.id, u.full_name);
  }

  const dateFilter = range ? getDateRangeISO(range) : null;

  let leadQuery = supabase.from("leads").select("created_by, status").eq("company_id", ctx.companyId);
  if (dateFilter) {
    leadQuery = leadQuery.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }
  const { data: leads } = await leadQuery;

  let quoteQuery = supabase.from("quotes").select("created_by, total_price, status").eq("company_id", ctx.companyId);
  if (dateFilter) {
    quoteQuery = quoteQuery.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }
  const { data: quotes } = await quoteQuery;

  const repMap = new Map<string, { leadCount: number; wonCount: number; quoteCount: number; acceptedQuoteValue: number }>();

  for (const uid of userIds) {
    repMap.set(uid, { leadCount: 0, wonCount: 0, quoteCount: 0, acceptedQuoteValue: 0 });
  }

  for (const lead of (leads || []) as { created_by: string | null; status: string }[]) {
    if (!lead.created_by || !repMap.has(lead.created_by)) continue;
    const rep = repMap.get(lead.created_by)!;
    rep.leadCount++;
    if (lead.status === "won") rep.wonCount++;
  }

  for (const quote of (quotes || []) as { created_by: string | null; total_price: number; status: string }[]) {
    if (!quote.created_by || !repMap.has(quote.created_by)) continue;
    const rep = repMap.get(quote.created_by)!;
    rep.quoteCount++;
    if (quote.status === "accepted") {
      rep.acceptedQuoteValue += Number(quote.total_price || 0);
    }
  }

  const reps = Array.from(repMap.entries())
    .map(([userId, data]) => ({
      userId,
      fullName: userNames.get(userId) || "Unknown",
      ...data,
    }))
    .sort((a, b) => b.leadCount - a.leadCount);

  return { supported: true, reps };
}

export async function getProjectPipelineReport(range?: DateRangeInput): Promise<ProjectPipelineReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("projects").select("status").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: projects, error } = await query;

  if (error || !projects) {
    console.error("Error fetching project pipeline:", error);
    return { totalProjects: 0, activeCount: 0, completedCount: 0, cancelledCount: 0, byStatus: [] };
  }

  const statusCounts: Record<string, number> = {};
  let activeCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;

  const terminalStatuses = new Set(["commissioned", "handover_complete", "closed"]);
  const cancelledStatuses = new Set(["cancelled"]);

  for (const p of projects) {
    const s = p.status;
    statusCounts[s] = (statusCounts[s] || 0) + 1;
    if (terminalStatuses.has(s)) completedCount++;
    else if (cancelledStatuses.has(s)) cancelledCount++;
    else activeCount++;
  }

  const byStatus = Object.entries(statusCounts)
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);

  return { totalProjects: projects.length, activeCount, completedCount, cancelledCount, byStatus };
}

export async function getProjectCompletionReport(): Promise<ProjectCompletionReport> {
  return { supported: false, totalCompleted: 0, onTimeCount: 0, delayedCount: 0, onTimeRate: 0 };
}

export async function getSurveyToQuoteConversionReport(): Promise<SurveyToQuoteReport> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data: surveys } = await supabase
    .from("site_surveys")
    .select("id, lead_id")
    .eq("company_id", ctx.companyId);

  if (!surveys || surveys.length === 0) {
    return { supported: true, surveysWithQuotes: 0, totalSurveys: 0, conversionRate: 0 };
  }

  const leadIds = surveys
    .map((s: { lead_id: string | null }) => s.lead_id)
    .filter(Boolean) as string[];

  if (leadIds.length === 0) {
    return { supported: true, surveysWithQuotes: 0, totalSurveys: surveys.length, conversionRate: 0 };
  }

  const { data: quotes } = await supabase
    .from("quotes")
    .select("lead_id")
    .eq("company_id", ctx.companyId)
    .in("lead_id", leadIds);

  const quotedLeadIds = new Set((quotes || []).map((q: { lead_id: string }) => q.lead_id));
  const surveysWithQuotes = surveys.filter((s: { lead_id: string | null }) => s.lead_id && quotedLeadIds.has(s.lead_id)).length;

  const totalSurveys = surveys.length;
  const conversionRate = totalSurveys > 0 ? surveysWithQuotes / totalSurveys : 0;

  return { supported: true, surveysWithQuotes, totalSurveys, conversionRate };
}

export async function getEquipmentPopularityReport(): Promise<EquipmentPopularityReport> {
  return { supported: false, items: [] };
}

export async function getSupportReport(range?: DateRangeInput): Promise<SupportReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("support_tickets").select("status, issue_category, priority, assigned_to, created_at, resolved_at").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: tickets, error } = await query;

  if (error || !tickets) {
    console.error("Error fetching support report:", error);
    return {
      totalTickets: 0, openTickets: 0, resolvedCount: 0,
      byStatus: [], byCategory: [], byPriority: [],
      averageResolutionHours: null, technicianPerformance: [],
    };
  }

  const statusCounts: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};
  const priorityCounts: Record<string, number> = {};
  const techMap = new Map<string, { resolvedCount: number; totalHours: number }>();
  let openTickets = 0;
  let resolvedCount = 0;
  let totalResolutionHours = 0;
  let resolutionSamples = 0;

  const openStatuses = new Set(["new", "assigned", "in_progress", "waiting_customer", "waiting_parts"]);

  for (const t of tickets as { status: string; issue_category: string; priority: string; assigned_to: string | null; created_at: string; resolved_at: string | null }[]) {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    categoryCounts[t.issue_category] = (categoryCounts[t.issue_category] || 0) + 1;
    priorityCounts[t.priority] = (priorityCounts[t.priority] || 0) + 1;

    if (openStatuses.has(t.status)) openTickets++;
    if (t.status === "resolved" || t.status === "closed") resolvedCount++;

    if (t.resolved_at && t.created_at) {
      const created = new Date(t.created_at).getTime();
      const resolved = new Date(t.resolved_at).getTime();
      const hours = (resolved - created) / (1000 * 60 * 60);
      if (hours >= 0) {
        totalResolutionHours += hours;
        resolutionSamples++;

        if (t.assigned_to) {
          const tech = techMap.get(t.assigned_to) || { resolvedCount: 0, totalHours: 0 };
          tech.resolvedCount++;
          tech.totalHours += hours;
          techMap.set(t.assigned_to, tech);
        }
      }
    }
  }

  const averageResolutionHours = resolutionSamples > 0 ? totalResolutionHours / resolutionSamples : null;

  const techUserIds = Array.from(techMap.keys());
  const { data: users } = await supabase.from("users").select("id, full_name").in("id", techUserIds);
  const userNames = new Map<string, string>();
  for (const u of (users || []) as { id: string; full_name: string }[]) {
    userNames.set(u.id, u.full_name);
  }

  const technicianPerformance = Array.from(techMap.entries())
    .map(([userId, data]) => ({
      userId,
      fullName: userNames.get(userId) || "Unknown",
      resolvedCount: data.resolvedCount,
      averageHours: data.resolvedCount > 0 ? data.totalHours / data.resolvedCount : 0,
    }))
    .sort((a, b) => b.resolvedCount - a.resolvedCount);

  const byStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count);
  const byCategory = Object.entries(categoryCounts).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);
  const byPriority = Object.entries(priorityCounts).map(([priority, count]) => ({ priority, count })).sort((a, b) => b.count - a.count);

  return {
    totalTickets: tickets.length, openTickets, resolvedCount,
    byStatus, byCategory, byPriority,
    averageResolutionHours, technicianPerformance,
  };
}

export async function getTaskReport(range?: DateRangeInput): Promise<TaskReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("project_tasks").select("status, priority, due_date, assigned_to").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: tasks, error } = await query;

  if (error || !tasks) {
    console.error("Error fetching task report:", error);
    return { totalTasks: 0, openTasks: 0, overdueTasks: 0, completedTasks: 0, myTasks: 0, byStatus: [], byPriority: [] };
  }

  const terminalStatuses = new Set(["done", "cancelled"]);
  const statusCounts: Record<string, number> = {};
  const priorityCounts: Record<string, number> = {};
  let openTasks = 0;
  let completedTasks = 0;
  let overdueTasks = 0;
  let myTasks = 0;
  const todayStr = new Date().toISOString().split("T")[0];
  const taskArr = tasks as { status: string; priority: string; due_date: string | null; assigned_to: string | null }[];

  for (const task of taskArr) {
    statusCounts[task.status] = (statusCounts[task.status] || 0) + 1;
    priorityCounts[task.priority] = (priorityCounts[task.priority] || 0) + 1;

    if (terminalStatuses.has(task.status)) {
      completedTasks++;
    } else {
      openTasks++;
      if (task.due_date && task.due_date < todayStr) {
        overdueTasks++;
      }
    }

    if (task.assigned_to === ctx.userId && !terminalStatuses.has(task.status)) {
      myTasks++;
    }
  }

  const byStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count);
  const byPriority = Object.entries(priorityCounts).map(([priority, count]) => ({ priority, count })).sort((a, b) => b.count - a.count);

  return {
    totalTasks: tasks.length,
    openTasks,
    overdueTasks,
    completedTasks,
    myTasks,
    byStatus,
    byPriority,
  };
}

export async function getDocumentReport(range?: DateRangeInput): Promise<DocumentReport> {
  const ctx = await requireUser();
  const supabase = await createClient();
  const dateFilter = range ? getDateRangeISO(range) : null;

  let query = supabase.from("documents").select("is_customer_visible, customer_id, project_id, quote_id, lead_id, size_bytes").eq("company_id", ctx.companyId);
  if (dateFilter) {
    query = query.gte("created_at", dateFilter.start).lte("created_at", dateFilter.end);
  }

  const { data: docs, error } = await query;

  if (error || !docs) {
    console.error("Error fetching document report:", error);
    return { totalDocuments: 0, customerVisibleCount: 0, byEntityType: [], totalSizeBytes: null };
  }

  const entityTypeCounts: Record<string, number> = {};
  let customerVisibleCount = 0;
  let totalSizeBytes = 0;
  let hasSize = false;

  for (const doc of docs as { is_customer_visible: boolean; customer_id: string | null; project_id: string | null; quote_id: string | null; lead_id: string | null; size_bytes: number | null }[]) {
    if (doc.is_customer_visible) customerVisibleCount++;

    if (doc.customer_id) entityTypeCounts["customer"] = (entityTypeCounts["customer"] || 0) + 1;
    else if (doc.project_id) entityTypeCounts["project"] = (entityTypeCounts["project"] || 0) + 1;
    else if (doc.quote_id) entityTypeCounts["quote"] = (entityTypeCounts["quote"] || 0) + 1;
    else if (doc.lead_id) entityTypeCounts["lead"] = (entityTypeCounts["lead"] || 0) + 1;
    else entityTypeCounts["other"] = (entityTypeCounts["other"] || 0) + 1;

    if (doc.size_bytes != null) {
      totalSizeBytes += doc.size_bytes;
      hasSize = true;
    }
  }

  const byEntityType = Object.entries(entityTypeCounts).map(([entityType, count]) => ({ entityType, count })).sort((a, b) => b.count - a.count);

  return {
    totalDocuments: docs.length,
    customerVisibleCount,
    byEntityType,
    totalSizeBytes: hasSize ? totalSizeBytes : null,
  };
}

export async function getReportsOverview(range?: DateRangeInput): Promise<ReportsOverview> {
  const [salesPipeline, quoteConversion, revenue, salesRepPerformance, projectPipeline, projectCompletion, surveyToQuote, equipmentPopularity, support, task, document] = await Promise.all([
    getSalesPipelineReport(range),
    getQuoteConversionReport(range),
    getRevenueReport(range),
    getSalesRepPerformanceReport(range),
    getProjectPipelineReport(range),
    getProjectCompletionReport(),
    getSurveyToQuoteConversionReport(),
    getEquipmentPopularityReport(),
    getSupportReport(range),
    getTaskReport(range),
    getDocumentReport(range),
  ]);

  return {
    salesPipeline, quoteConversion, revenue, salesRepPerformance,
    projectPipeline, projectCompletion, surveyToQuote, equipmentPopularity, support,
    task, document,
  };
}
