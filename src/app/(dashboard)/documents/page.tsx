import { getDocumentsForCompany } from "@/lib/data/documents";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { DOCUMENT_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { DocumentDownloadButton } from "./document-download-button";
import { DeleteDocumentButton } from "./delete-document-button";
import { FileText, Upload } from "lucide-react";
import Link from "next/link";

function getDocTypeLabel(type: string) {
  const t = DOCUMENT_TYPES.find((dt) => dt.value === type);
  return t?.label || type;
}

function getEntityLabel(doc: {
  customers?: { id: string; name: string } | null;
  projects?: { id: string; title: string } | null;
  quotes?: { id: string; quote_number: string } | null;
}) {
  if (doc.projects) return `Project: ${doc.projects.title}`;
  if (doc.customers) return `Customer: ${doc.customers.name}`;
  if (doc.quotes) return `Quote: ${doc.quotes.quote_number}`;
  return null;
}

function getEntityHref(doc: {
  project_id?: string | null;
  customer_id?: string | null;
  quote_id?: string | null;
}) {
  if (doc.project_id) return `/projects/${doc.project_id}`;
  if (doc.customer_id) return `/customers/${doc.customer_id}`;
  if (doc.quote_id) return `/quotes/${doc.quote_id}`;
  return null;
}

function formatSize(bytes: number | null | undefined): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DocumentsPage() {
  const { data: documents, count } = await getDocumentsForCompany();

  return (
    <div>
      <PageHeader
        title="Documents"
        description={`${count} document${count === 1 ? "" : "s"} total`}
      >
        <Link
          href="/documents/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Upload className="h-4 w-4 mr-2" />
          Upload Document
        </Link>
      </PageHeader>

      {documents.length === 0 ? (
        <EmptyState
          title="No documents yet"
          description="Upload your first document to get started"
          icon={FileText}
          actionLabel="Upload Document"
        />
      ) : (
        <div className="bg-white rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Document</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Linked To</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Uploaded</th>
                  <th className="px-4 py-3 font-medium w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => {
                  const entityLabel = getEntityLabel(doc);
                  const entityHref = getEntityHref(doc);
                  return (
                    <tr key={doc.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate max-w-[250px]">
                              {doc.title}
                            </p>
                            {doc.original_filename && (
                              <p className="text-xs text-muted-foreground truncate max-w-[250px]">
                                {doc.original_filename}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge label={getDocTypeLabel(doc.document_type)} />
                      </td>
                      <td className="px-4 py-3">
                        {entityHref ? (
                          <Link
                            href={entityHref}
                            className="text-sm text-primary hover:underline"
                          >
                            {entityLabel}
                          </Link>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatSize(doc.size_bytes || doc.file_size)}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDate(doc.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {doc.storage_bucket && doc.storage_path && (
                            <DocumentDownloadButton
                              documentId={doc.id}
                              filename={doc.original_filename || doc.title}
                            />
                          )}
                          <DeleteDocumentButton documentId={doc.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
