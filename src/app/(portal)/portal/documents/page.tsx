import { getPortalDocuments } from "@/lib/data/portal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { DOCUMENT_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { DocumentDownloadButton } from "@/app/(dashboard)/documents/document-download-button";
import { FileText } from "lucide-react";

function getDocTypeLabel(type: string) {
  const t = DOCUMENT_TYPES.find((dt) => dt.value === type);
  return t?.label || type;
}

export default async function PortalDocumentsPage() {
  const documents = await getPortalDocuments();

  return (
    <div>
      <PageHeader
        title="My Documents"
        description={`${documents.length} document${documents.length === 1 ? "" : "s"} available`}
      />

      {documents.length === 0 ? (
        <EmptyState
          title="No documents yet"
          description="Documents shared with you will appear here"
          icon={FileText}
        />
      ) : (
        <div className="bg-white rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Document</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium w-20">Download</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate max-w-[300px]">
                            {doc.title}
                          </p>
                          {doc.original_filename && (
                            <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                              {doc.original_filename}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge label={getDocTypeLabel(doc.document_type)} />
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(doc.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      {doc.storage_bucket && doc.storage_path && (
                        <DocumentDownloadButton
                          documentId={doc.id}
                          filename={doc.original_filename || doc.title}
                          variant="ghost"
                          size="icon"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
