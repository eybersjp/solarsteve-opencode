import { getDocumentsForEntity } from "@/lib/data/documents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { DOCUMENT_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { DocumentDownloadButton } from "@/app/(dashboard)/documents/document-download-button";
import { FileText } from "lucide-react";
import Link from "next/link";

function getDocTypeLabel(type: string) {
  const t = DOCUMENT_TYPES.find((dt) => dt.value === type);
  return t?.label || type;
}

function formatSize(bytes: number | null | undefined): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface Props {
  entityType: "customer" | "project" | "quote";
  entityId: string;
}

function getUploadHref(entityType: string, entityId: string): string {
  const params = new URLSearchParams();
  if (entityType === "customer") {
    params.set("entityType", "customer");
    params.set("customerId", entityId);
  } else if (entityType === "project") {
    params.set("entityType", "project");
    params.set("projectId", entityId);
  } else if (entityType === "quote") {
    params.set("entityType", "quote");
    params.set("quoteId", entityId);
  }
  return `/documents/new?${params.toString()}`;
}

export async function LinkedDocuments({ entityType, entityId }: Props) {
  const documents = await getDocumentsForEntity(entityType, entityId);

  if (documents.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Documents</CardTitle>
            <Link
              href={getUploadHref(entityType, entityId)}
              className="text-sm text-primary hover:underline"
            >
              + Upload
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No documents linked.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Documents ({documents.length})</CardTitle>
          <Link
            href={getUploadHref(entityType, entityId)}
            className="text-sm text-primary hover:underline"
          >
            + Upload
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between py-2 border-b last:border-0"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{doc.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <StatusBadge label={getDocTypeLabel(doc.document_type)} />
                    {formatSize(doc.size_bytes || doc.file_size) && (
                      <span>{formatSize(doc.size_bytes || doc.file_size)}</span>
                    )}
                    <span>{formatDate(doc.created_at)}</span>
                  </div>
                </div>
              </div>
              {doc.storage_bucket && doc.storage_path && (
                <DocumentDownloadButton
                  documentId={doc.id}
                  filename={doc.original_filename || doc.title}
                  variant="ghost"
                />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
