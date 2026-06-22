import { getPortalProjects } from "@/lib/data/portal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { PROJECT_STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { FolderOpen } from "lucide-react";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = PROJECT_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

export default async function PortalProjectsPage() {
  const projects = await getPortalProjects();

  return (
    <div>
      <PageHeader
        title="My Projects"
        description="Track your solar installation projects"
      />

      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Your projects will appear here once started"
          icon={FolderOpen}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {projects.map((project) => {
            const statusInfo = getStatusInfo(project.status);
            const completedMilestones = project.project_milestones?.filter(
              (m) => m.is_completed
            ).length || 0;
            const totalMilestones = project.project_milestones?.length || 0;
            const progress =
              totalMilestones > 0
                ? Math.round((completedMilestones / totalMilestones) * 100)
                : 0;

            return (
              <Link key={project.id} href={`/portal/projects/${project.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold">{project.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {project.project_number}
                        </p>
                      </div>
                      <StatusBadge
                        label={statusInfo.label}
                        color={statusInfo.color}
                      />
                    </div>
                    {totalMilestones > 0 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Progress</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {project.installation_date && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Installation: {formatDate(project.installation_date)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
