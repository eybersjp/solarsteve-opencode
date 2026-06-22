"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import {
  validateFile,
  documentUploadSchema,
  type DocumentUploadInput,
} from "@/lib/documents/validation";
import { sanitizeFilename, buildStoragePath } from "@/lib/documents/storage-path";

const uuidSchema = z.string().uuid("Invalid ID format");

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function uploadDocumentAction(
  input: DocumentUploadInput,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_documents");
    const supabase = await createClient();

    const validated = documentUploadSchema.parse(input);

    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const validation = validateFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    if (validated.customer_id) {
      const { data: customer } = await supabase
        .from("customers")
        .select("id")
        .eq("id", validated.customer_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!customer) {
        return { success: false, error: "Customer not found" };
      }
    }

    if (validated.project_id) {
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("id", validated.project_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!project) {
        return { success: false, error: "Project not found" };
      }
    }

    if (validated.quote_id) {
      const { data: quote } = await supabase
        .from("quotes")
        .select("id")
        .eq("id", validated.quote_id)
        .eq("company_id", ctx.companyId)
        .single();
      if (!quote) {
        return { success: false, error: "Quote not found" };
      }
    }

    const { data: docInsert, error: docError } = await supabase
      .from("documents")
      .insert({
        company_id: ctx.companyId,
        customer_id: validated.customer_id || null,
        project_id: validated.project_id || null,
        quote_id: validated.quote_id || null,
        lead_id: validated.lead_id || null,
        document_type: validated.document_type,
        title: validated.title,
        description: validated.description || null,
        file_url: "",
        original_filename: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        is_customer_visible: validated.is_customer_visible || false,
        uploaded_by: ctx.userId,
      })
      .select("id")
      .single();

    if (docError || !docInsert) {
      console.error("Create document metadata error:", docError);
      return { success: false, error: docError?.message || "Failed to create document record" };
    }

    const safeFilename = sanitizeFilename(file.name);
    const entityType = validated.project_id
      ? "project"
      : validated.customer_id
        ? "customer"
        : validated.quote_id
          ? "quote"
          : "general";
    const entityId = validated.project_id || validated.customer_id || validated.quote_id || ctx.companyId;

    const storagePath = buildStoragePath({
      companyId: ctx.companyId,
      entityType: entityType as "project" | "customer" | "quote" | "general",
      entityId: entityId,
      documentId: docInsert.id,
      safeFilename,
    });

    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      await supabase.from("documents").delete().eq("id", docInsert.id);
      return { success: false, error: uploadError.message || "Failed to upload file" };
    }

    const { error: updateError } = await supabase
      .from("documents")
      .update({
        storage_bucket: "documents",
        storage_path: storagePath,
        file_url: storagePath,
        updated_at: new Date().toISOString(),
      })
      .eq("id", docInsert.id);

    if (updateError) {
      console.error("Update document path error:", updateError);
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "document_uploaded",
      entityType: "document",
      entityId: docInsert.id,
      details: {
        title: validated.title,
        document_type: validated.document_type,
        file_size: file.size,
        mime_type: file.type,
      },
    });

    revalidatePath("/documents");
    if (validated.project_id) revalidatePath(`/projects/${validated.project_id}`);
    if (validated.customer_id) revalidatePath(`/customers/${validated.customer_id}`);
    if (validated.quote_id) revalidatePath(`/quotes/${validated.quote_id}`);
    revalidatePath("/portal/documents");

    return { success: true, data: { id: docInsert.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Upload document action error:", err);
    return { success: false, error: "Failed to upload document" };
  }
}

export async function deleteDocumentAction(
  id: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_documents");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing, error: fetchError } = await supabase
      .from("documents")
      .select("title, storage_bucket, storage_path, project_id, customer_id, quote_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (fetchError || !existing) {
      return { success: false, error: "Document not found" };
    }

    if (existing.storage_bucket && existing.storage_path) {
      const { error: storageError } = await supabase.storage
        .from(existing.storage_bucket)
        .remove([existing.storage_path]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }
    }

    const { error } = await supabase
      .from("documents")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete document error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "document_deleted",
      entityType: "document",
      entityId: validatedId,
      details: { title: existing.title },
    });

    revalidatePath("/documents");
    if (existing.project_id) revalidatePath(`/projects/${existing.project_id}`);
    if (existing.customer_id) revalidatePath(`/customers/${existing.customer_id}`);
    if (existing.quote_id) revalidatePath(`/quotes/${existing.quote_id}`);
    revalidatePath("/portal/documents");

    return { success: true };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Delete document action error:", err);
    return { success: false, error: "Failed to delete document" };
  }
}

export async function createDocumentDownloadUrlAction(
  id: string
): Promise<{ url: string | null; error?: string }> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "view_documents");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: doc, error } = await supabase
      .from("documents")
      .select("storage_bucket, storage_path, original_filename")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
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

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "document_downloaded",
      entityType: "document",
      entityId: validatedId,
    });

    return { url: signedData.signedUrl };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { url: null, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Create download URL error:", err);
    return { url: null, error: "Failed to create download link" };
  }
}

export async function updateDocumentMetadataAction(
  id: string,
  input: { title?: string; description?: string; document_type?: string }
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_documents");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("documents")
      .select("id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Document not found" };
    }

    const updateData: Record<string, string | null> = {
      updated_at: new Date().toISOString(),
    };
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description || null;
    if (input.document_type !== undefined) updateData.document_type = input.document_type;

    const { error } = await supabase
      .from("documents")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update document error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "document_updated",
      entityType: "document",
      entityId: validatedId,
      details: input,
    });

    revalidatePath("/documents");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update document action error:", err);
    return { success: false, error: "Failed to update document" };
  }
}
