import { getPortalProjectById } from "@/lib/data/portal";
import { getPortalDocuments } from "@/lib/data/portal";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PROJECT_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { DocumentDownloadButton } from "@/app/(dashboard)/documents/document-download-button";
import { FileText } from "lucide-react";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = PROJECT_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getPortalProjectById(id);
  return {
    title: project ? `${project.title} | Solar Steve` : "Project Not Found",
  };
}

export default async function PortalProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getPortalProjectById(id);
  const allDocuments = await getPortalDocuments();

  if (!project) {
    notFound();
  }

  const statusInfo = getStatusInfo(project.status);
  const projectDocuments = allDocuments.filter(
    (doc) => doc.project_id === id
  );
  const completedMilestones =
    project.project_milestones?.filter((m) => m.is_completed).length || 0;
  const totalMilestones = project.project_milestones?.length || 0;
  const progress =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;

  return (
    <div>
      <PageHeader
        title={project.title}
        description={project.project_number}
      >
        <Link
          href="/portal/projects"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Projects
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Overall Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              {project.project_milestones && project.project_milestones.length > 0 ? (
                <div className="space-y-3">
                  {project.project_milestones.map((milestone) => (
                    <div key={milestone.id} className="flex items-center gap-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          milestone.is_completed ? "bg-green-500" : "bg-muted"
                        }`}
                      />
                      <div className="flex-1">
                        <p
                          className={`text-sm font-medium ${
                            milestone.is_completed ? "" : "text-muted-foreground"
                          }`}
                        >
                          {milestone.title}
                        </p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {milestone.completed_at
                          ? formatDate(milestone.completed_at)
                          : milestone.due_date
                            ? formatDate(milestone.due_date)
                            : "-"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No milestones defined.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documents ({projectDocuments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {projectDocuments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No documents available.</p>
              ) : (
                <div className="space-y-3">
                  {projectDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <p className="text-sm font-medium">{doc.title}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(doc.created_at)}
                        </span>
                        {doc.storage_bucket && doc.storage_path && (
                          <DocumentDownloadButton
                            documentId={doc.id}
                            filename={doc.original_filename || doc.title}
                            variant="ghost"
                            size="icon"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              {project.site_address && (
                <div>
                  <p className="text-sm text-muted-foreground">Site Address</p>
                  <p className="font-medium">{project.site_address}</p>
                </div>
              )}
              {project.installation_date && (
                <div>
                  <p className="text-sm text-muted-foreground">Installation Date</p>
                  <p className="font-medium">{formatDate(project.installation_date)}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{formatDate(project.created_at)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
