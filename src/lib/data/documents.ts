import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import type { Document, DocumentType } from "@/types/database";
import type { PaginatedResult, PaginationParams } from "./pagination";
import { calculateRange } from "./pagination";

export interface DocumentListItem extends Document {
  customers?: { id: string; name: string } | null;
  projects?: { id: string; title: string; project_number: string } | null;
  quotes?: { id: string; quote_number: string } | null;
  leads?: { id: string; first_name: string; last_name: string | null } | null;
  uploader?: { id: string; full_name: string } | null;
}

export interface DocumentFilters extends PaginationParams {
  document_type?: DocumentType;
  customer_id?: string;
  project_id?: string;
  quote_id?: string;
  entity_type?: string;
}

export interface DocumentUploadOptions {
  customers: { id: string; name: string }[];
  projects: { id: string; title: string; project_number: string }[];
  quotes: { id: string; quote_number: string }[];
  leads: { id: string; name: string }[];
}

export async function getDocumentsForCompany(
  filters?: DocumentFilters
): Promise<PaginatedResult<DocumentListItem>> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const { from, to } = calculateRange(page, pageSize);

  let query = supabase
    .from("documents")
    .select(
      "*, customers!documents_customer_id_fkey(id, name), projects!documents_project_id_fkey(id, title, project_number), quotes!documents_quote_id_fkey(id, quote_number), leads!documents_lead_id_fkey(id, first_name, last_name)",
      { count: "exact", head: false }
    )
    .eq("company_id", ctx.companyId);

  if (filters?.document_type) {
    query = query.eq("document_type", filters.document_type);
  }

  if (filters?.customer_id) {
    query = query.eq("customer_id", filters.customer_id);
  }

  if (filters?.project_id) {
    query = query.eq("project_id", filters.project_id);
  }

  if (filters?.quote_id) {
    query = query.eq("quote_id", filters.quote_id);
  }

  if (filters?.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,original_filename.ilike.%${filters.search}%`
    );
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching documents:", error);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  const uploaderIds = [
    ...new Set((data || []).map((d) => d.uploaded_by).filter(Boolean)),
  ] as string[];

  const uploaders: Map<string, string> = new Map();
  if (uploaderIds.length > 0) {
    const { data: users } = await supabase
      .from("users")
      .select("id, full_name")
      .in("id", uploaderIds);
    for (const u of users || []) {
      uploaders.set(u.id, u.full_name);
    }
  }

  const items = ((data as DocumentListItem[]) || []).map((doc) => ({
    ...doc,
    uploader: doc.uploaded_by
      ? { id: doc.uploaded_by, full_name: uploaders.get(doc.uploaded_by) || "Unknown" }
      : null,
  }));

  return {
    data: items,
    count: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getDocumentById(
  id: string
): Promise<DocumentListItem | null> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("documents")
    .select(
      "*, customers!documents_customer_id_fkey(id, name), projects!documents_project_id_fkey(id, title, project_number), quotes!documents_quote_id_fkey(id, quote_number), leads!documents_lead_id_fkey(id, first_name, last_name)"
    )
    .eq("id", id)
    .eq("company_id", ctx.companyId)
    .single();

  if (error) {
    console.error("Error fetching document:", error);
    return null;
  }

  const doc = data as DocumentListItem;

  if (doc.uploaded_by) {
    const { data: user } = await supabase
      .from("users")
      .select("id, full_name")
      .eq("id", doc.uploaded_by)
      .single();
    doc.uploader = user
      ? { id: user.id, full_name: user.full_name }
      : { id: doc.uploaded_by, full_name: "Unknown" };
  }

  return doc;
}

export async function getDocumentsForEntity(
  entityType: "customer" | "project" | "quote",
  entityId: string
): Promise<DocumentListItem[]> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const fkColumn =
    entityType === "customer"
      ? "customer_id"
      : entityType === "project"
        ? "project_id"
        : "quote_id";

  const { data, error } = await supabase
    .from("documents")
    .select(
      "*, customers!documents_customer_id_fkey(id, name), projects!documents_project_id_fkey(id, title, project_number), quotes!documents_quote_id_fkey(id, quote_number)"
    )
    .eq("company_id", ctx.companyId)
    .eq(fkColumn, entityId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching entity documents:", error);
    return [];
  }

  return (data as DocumentListItem[]) || [];
}

export async function getDocumentUploadOptions(): Promise<DocumentUploadOptions> {
  const ctx = await requireUser();
  const supabase = await createClient();

  const [customersResult, projectsResult, quotesResult, leadsResult] =
    await Promise.all([
      supabase
        .from("customers")
        .select("id, name")
        .eq("company_id", ctx.companyId)
        .order("name", { ascending: true }),
      supabase
        .from("projects")
        .select("id, title, project_number")
        .eq("company_id", ctx.companyId)
        .order("created_at", { ascending: false }),
      supabase
        .from("quotes")
        .select("id, quote_number")
        .eq("company_id", ctx.companyId)
        .order("created_at", { ascending: false }),
      supabase
        .from("leads")
        .select("id, first_name, last_name")
        .eq("company_id", ctx.companyId)
        .order("created_at", { ascending: false }),
    ]);

  return {
    customers: (customersResult.data || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
    projects: (projectsResult.data || []).map((p) => ({
      id: p.id,
      title: p.title,
      project_number: p.project_number,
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

export async function getDocumentDownloadUrl(
  id: string
): Promise<{ url: string | null; error?: string }> {
  try {
    const ctx = await requireUser();
    const supabase = await createClient();

    const { data: doc, error } = await supabase
      .from("documents")
      .select("storage_bucket, storage_path, file_url, original_filename")
      .eq("id", id)
      .eq("company_id", ctx.companyId)
      .single();

    if (error || !doc) {
      return { url: null, error: "Document not found" };
    }

    if (doc.storage_bucket && doc.storage_path) {
      const { data: signedData, error: signedError } = await supabase.storage
        .from(doc.storage_bucket)
        .createSignedUrl(doc.storage_path, 120);

      if (signedError) {
        return { url: null, error: signedError.message };
      }

      return { url: signedData.signedUrl };
    }

    if (doc.file_url) {
      return { url: doc.file_url };
    }

    return { url: null, error: "No file found" };
  } catch (err) {
    console.error("Error creating download URL:", err);
    return { url: null, error: "Failed to create download URL" };
  }
}
