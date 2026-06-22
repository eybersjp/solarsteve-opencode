import { createClient } from "@/lib/supabase/server";
import { requirePortalCustomer } from "@/lib/auth/portal-context";
import type { Project, Quote, QuoteItem, Document, ProjectMilestone } from "@/types/database";

export interface PortalDashboardData {
  activeProjects: number;
  openQuotes: number;
  recentDocuments: Document[];
  projectMilestones: (ProjectMilestone & { projects?: { title: string } | null })[];
}

export async function getPortalDashboardData(): Promise<PortalDashboardData> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const [{ count: activeProjects }, { count: openQuotes }, { data: recentDocuments }, { data: milestones }] =
    await Promise.all([
      supabase
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("company_id", ctx.companyId)
        .eq("customer_id", ctx.customerId)
        .neq("status", "closed"),
      supabase
        .from("quotes")
        .select("*", { count: "exact", head: true })
        .eq("company_id", ctx.companyId)
        .eq("customer_id", ctx.customerId)
        .in("status", ["draft", "sent", "viewed"]),
      supabase
        .from("documents")
        .select("*")
        .eq("company_id", ctx.companyId)
        .eq("customer_id", ctx.customerId)
        .eq("is_customer_visible", true)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("project_milestones")
        .select("*, projects!inner(title)")
        .eq("company_id", ctx.companyId)
        .in(
          "project_id",
          (
            await supabase
              .from("projects")
              .select("id")
              .eq("company_id", ctx.companyId)
              .eq("customer_id", ctx.customerId)
          ).data?.map((p) => p.id) || []
        )
        .eq("is_completed", false)
        .order("due_date", { ascending: true })
        .limit(10),
    ]);

  return {
    activeProjects: activeProjects || 0,
    openQuotes: openQuotes || 0,
    recentDocuments: (recentDocuments as Document[]) || [],
    projectMilestones: (milestones as (ProjectMilestone & { projects?: { title: string } | null })[]) || [],
  };
}

export interface PortalProjectList extends Project {
  project_milestones?: ProjectMilestone[];
}

export async function getPortalProjects(): Promise<PortalProjectList[]> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching portal projects:", error);
    return [];
  }

  const projects = (data as PortalProjectList[]) || [];

  const projectsWithMilestones = await Promise.all(
    projects.map(async (project) => {
      const { data: milestones } = await supabase
        .from("project_milestones")
        .select("*")
        .eq("project_id", project.id)
        .order("created_at", { ascending: true });
      return { ...project, project_milestones: (milestones as ProjectMilestone[]) || [] };
    })
  );

  return projectsWithMilestones;
}

export async function getPortalProjectById(
  id: string
): Promise<PortalProjectList | null> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .single();

  if (error || !data) {
    return null;
  }

  const project = data as PortalProjectList;

  const { data: milestones } = await supabase
    .from("project_milestones")
    .select("*")
    .eq("project_id", project.id)
    .order("created_at", { ascending: true });

  return { ...project, project_milestones: (milestones as ProjectMilestone[]) || [] };
}

export interface PortalQuoteList extends Quote {
  quote_items?: QuoteItem[];
}

export async function getPortalQuotes(): Promise<PortalQuoteList[]> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching portal quotes:", error);
    return [];
  }

  const quotes = (data as PortalQuoteList[]) || [];

  const quotesWithItems = await Promise.all(
    quotes.map(async (quote) => {
      const { data: items } = await supabase
        .from("quote_items")
        .select("*")
        .eq("quote_id", quote.id)
        .order("created_at", { ascending: true });
      return { ...quote, quote_items: (items as QuoteItem[]) || [] };
    })
  );

  return quotesWithItems;
}

export async function getPortalQuoteById(
  id: string
): Promise<PortalQuoteList | null> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .single();

  if (error || !data) {
    return null;
  }

  const quote = data as PortalQuoteList;

  const { data: items } = await supabase
    .from("quote_items")
    .select("*")
    .eq("quote_id", quote.id)
    .order("created_at", { ascending: true });

  return { ...quote, quote_items: (items as QuoteItem[]) || [] };
}

export async function getPortalDocuments(): Promise<Document[]> {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .eq("is_customer_visible", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching portal documents:", error);
    return [];
  }

  return (data as Document[]) || [];
}

export async function getPortalDocumentDownloadUrl(
  id: string
): Promise<{ url: string | null; error?: string }> {
  try {
    const ctx = await requirePortalCustomer();
    const supabase = await createClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("storage_bucket, storage_path, original_filename")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .eq("customer_id", ctx.customerId)
      .eq("is_customer_visible", true)
      .single();

    if (error || !doc) {
      return { url: null, error: "Document not found" };
    }

    if (!doc.storage_bucket || !doc.storage_path) {
      return { url: null, error: "No stored file found" };
    }

    const { data: signedData, error: signedError } = await supabase.storage
      .from(doc.storage_bucket)
      .createSignedUrl(doc.storage_path, 120);

    if (signedError) {
      return { url: null, error: signedError.message };
    }

    return { url: signedData.signedUrl };
  } catch (err) {
    console.error("Error creating portal download URL:", err);
    return { url: null, error: "Failed to create download link" };
  }
}
