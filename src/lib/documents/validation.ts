import { z } from "zod";

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export const MAX_DOCUMENT_SIZE_BYTES = MAX_FILE_SIZE_BYTES;

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = ALLOWED_MIME_TYPES;

export const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
] as const;

export const ALLOWED_DOCUMENT_EXTENSIONS = ALLOWED_EXTENSIONS;

const EXECUTABLE_EXTENSIONS = [
  ".exe", ".bat", ".cmd", ".com", ".msi", ".scr",
  ".ps1", ".vbs", ".js", ".jar", ".wasm", ".sh",
  ".bash", ".zsh", ".pl", ".py", ".rb",
];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFile(file: File): FileValidationResult {
  if (file.size === 0) {
    return { valid: false, error: "File is empty" };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: "File exceeds maximum size of 20 MB" };
  }

  const extension = "." + file.name.split(".").pop()?.toLowerCase();
  if (EXECUTABLE_EXTENSIONS.includes(extension)) {
    return { valid: false, error: "Executable files are not allowed" };
  }

  const isAllowedMime = (ALLOWED_MIME_TYPES as readonly string[]).includes(file.type);
  const isAllowedExt = (ALLOWED_EXTENSIONS as readonly string[]).includes(extension);

  if (!isAllowedMime && !isAllowedExt) {
    return { valid: false, error: "File type is not supported" };
  }

  return { valid: true };
}

export const documentEntityTypeSchema = z.enum([
  "customer", "project", "quote", "lead", "general",
] as const);

export const documentUploadSchema = z.object({
  document_type: z.enum([
    "quote_doc", "proposal", "site_survey", "sld", "invoice",
    "proof_of_payment", "compliance_certificate", "commissioning_report",
    "warranty", "datasheet", "manual", "signed_acceptance", "photos", "other",
  ] as const),
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().max(1000).optional(),
  customer_id: z.string().uuid().optional().nullable(),
  project_id: z.string().uuid().optional().nullable(),
  quote_id: z.string().uuid().optional().nullable(),
  lead_id: z.string().uuid().optional().nullable(),
  is_customer_visible: z.boolean().optional().default(false),
});

export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;

export const documentUpdateSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  document_type: z.enum([
    "quote_doc", "proposal", "site_survey", "sld", "invoice",
    "proof_of_payment", "compliance_certificate", "commissioning_report",
    "warranty", "datasheet", "manual", "signed_acceptance", "photos", "other",
  ] as const).optional(),
  is_customer_visible: z.boolean().optional(),
});

export type DocumentUpdateInput = z.infer<typeof documentUpdateSchema>;

export function validateDocumentFile(file: File): FileValidationResult {
  return validateFile(file);
}
