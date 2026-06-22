import { getDocumentUploadOptions } from "@/lib/data/documents";
import { PageHeader } from "@/components/shared/page-header";
import { DocumentUploadForm } from "../document-upload-form";

export default async function NewDocumentPage(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = props.searchParams ? await props.searchParams : {};
  const options = await getDocumentUploadOptions();

  const preselect = {
    entityType: typeof searchParams?.entityType === "string" ? searchParams.entityType : undefined,
    entityId: typeof searchParams?.entityId === "string" ? searchParams.entityId : undefined,
    customerId: typeof searchParams?.customerId === "string" ? searchParams.customerId : undefined,
    projectId: typeof searchParams?.projectId === "string" ? searchParams.projectId : undefined,
    quoteId: typeof searchParams?.quoteId === "string" ? searchParams.quoteId : undefined,
  };

  return (
    <div>
      <PageHeader
        title="Upload Document"
        description="Add a new document to the system"
      />
      <DocumentUploadForm options={options} preselect={preselect} />
    </div>
  );
}
