import { getProjectById } from "@/lib/data/projects";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PROJECT_STATUSES, TASK_STATUSES } from "@/lib/constants";
import { ProjectStatusActions } from "@/components/projects/project-status-actions";
import { LinkedDocuments } from "@/components/documents/linked-documents";
import { calculateChecklistProgress } from "@/lib/tasks/checklist";
import { isAfter, parseISO, startOfDay } from "date-fns";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = PROJECT_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

const projectStatusFlow = [
  "approved",
  "deposit_paid",
  "design_finalised",
  "materials_ordered",
  "installation_scheduled",
  "installation_in_progress",
  "installation_complete",
  "commissioning_in_progress",
  "commissioned",
  "handover_complete",
  "closed",
];

function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === "done" || status === "cancelled") return false;
  try {
    return isAfter(startOfDay(new Date()), startOfDay(parseISO(dueDate)));
  } catch {
    return false;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  return {
    title: project
      ? `${project.title} | Solar Steve`
      : "Project Not Found",
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  const statusInfo = getStatusInfo(project.status);
  const customerName = project.customers?.name || "-";
  const linkedQuote = project.quotes;
  const currentIndex = projectStatusFlow.indexOf(project.status);

  const milestoneProgress =
    project.project_milestones.length > 0
      ? Math.round(
          (project.project_milestones.filter((m) => m.is_completed).length /
            project.project_milestones.length) *
            100
        )
      : currentIndex >= 0
        ? Math.round(
            (currentIndex / (projectStatusFlow.length - 1)) * 100
          )
        : 0;

  const openTasks = project.project_tasks.filter((t) => t.status !== "done" && t.status !== "cancelled").length;
  const overdueTasks = project.project_tasks.filter(
    (t) => t.due_date && t.status !== "done" && t.status !== "cancelled" && isOverdue(t.due_date, t.status)
  ).length;

  return (
    <div>
      <PageHeader
        title={project.title}
        description={`${project.project_number} — ${customerName}`}
      >
        <Link
          href="/projects"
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
                  <span>{milestoneProgress}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${milestoneProgress}%` }}
                  />
                </div>
              </div>
              <div className="space-y-3">
                {project.project_milestones.length > 0
                  ? project.project_milestones.map((milestone) => (
                      <div
                        key={milestone.id}
                        className="flex items-center gap-3"
                      >
                        <div
                          className={`w-3 h-3 rounded-full ${
                            milestone.is_completed
                              ? "bg-green-500"
                              : "bg-muted"
                          }`}
                        />
                        <div className="flex-1">
                          <p
                            className={`text-sm font-medium ${
                              milestone.is_completed
                                ? ""
                                : "text-muted-foreground"
                            }`}
                          >
                            {milestone.title}
                          </p>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {milestone.completed_at
                            ? new Date(
                                milestone.completed_at
                              ).toLocaleDateString("en-ZA")
                            : milestone.due_date
                              ? new Date(
                                  milestone.due_date
                                ).toLocaleDateString("en-ZA")
                              : "-"}
                        </span>
                      </div>
                    ))
                  : projectStatusFlow.map((s, i) => {
                      const info = getStatusInfo(s);
                      const isPast = i <= currentIndex;
                      return (
                        <div key={s} className="flex items-center gap-3">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              isPast ? "bg-green-500" : "bg-muted"
                            }`}
                          />
                          <div className="flex-1">
                            <p
                              className={`text-sm font-medium ${
                                isPast ? "" : "text-muted-foreground"
                              }`}
                            >
                              {info.label}
                            </p>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">
                    {project.customers ? (
                      <Link
                        href={`/customers/${project.customers.id}`}
                        className="text-primary hover:underline"
                      >
                        {project.customers.name}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quote</p>
                  <p className="font-medium">
                    {linkedQuote ? (
                      <Link
                        href={`/quotes/${linkedQuote.id}`}
                        className="text-primary hover:underline"
                      >
                        {linkedQuote.quote_number}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  Tasks ({project.project_tasks.length})
                </CardTitle>
                <Link
                  href={`/tasks/new?projectId=${id}`}
                  className="text-sm text-primary hover:underline"
                >
                  + New Task
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4 text-sm">
                <span>{openTasks} open</span>
                {overdueTasks > 0 && (
                  <span className="text-red-600 font-medium">{overdueTasks} overdue</span>
                )}
              </div>
              {project.project_tasks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No tasks created yet.</p>
              ) : (
                <div className="space-y-3">
                  {project.project_tasks.map((task) => {
                    const statusInfo = (() => {
                      const s = TASK_STATUSES.find((s) => s.value === task.status);
                      return { label: s?.label || task.status.replace(/_/g, " "), color: s?.color };
                    })();
                    const cProgress = calculateChecklistProgress(task.checklist || []);
                    const taskOverdue = isOverdue(task.due_date, task.status);
                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between py-2 border-b last:border-0"
                      >
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/tasks/${task.id}`}
                            className="text-sm font-medium hover:text-primary"
                          >
                            {task.title}
                          </Link>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                            {task.due_date && (
                              <span className={taskOverdue ? "text-red-600 font-medium" : ""}>
                                Due {new Date(task.due_date).toLocaleDateString("en-ZA")}
                                {taskOverdue ? " ⚠" : ""}
                              </span>
                            )}
                            {cProgress.total > 0 && (
                              <span>{cProgress.completed}/{cProgress.total}</span>
                            )}
                          </div>
                        </div>
                        <StatusBadge
                          label={statusInfo.label}
                          color={statusInfo.color}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {project.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{project.notes}</p>
              </CardContent>
            </Card>
          )}

          <LinkedDocuments entityType="project" entityId={id} />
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
                  <p className="text-sm text-muted-foreground">Site</p>
                  <p className="font-medium">{project.site_address}</p>
                </div>
              )}
              {project.installation_date && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Installation Date
                  </p>
                  <p className="font-medium">
                    {new Date(
                      project.installation_date
                    ).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              {project.commissioning_date && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Commissioning Date
                  </p>
                  <p className="font-medium">
                    {new Date(
                      project.commissioning_date
                    ).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">
                  {new Date(project.created_at).toLocaleDateString("en-ZA")}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <ProjectStatusActions
                projectId={id}
                currentStatus={project.status as import("@/types/database").ProjectStatus}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
