import { getTaskById } from "@/lib/data/tasks";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_STATUSES, TASK_PRIORITIES } from "@/lib/constants";
import { TaskStatusActions } from "@/components/tasks/task-status-actions";
import { TaskChecklist } from "@/components/tasks/task-checklist";
import { calculateChecklistProgress } from "@/lib/tasks/checklist";
import { isTaskTerminal } from "@/lib/tasks/status";
import Link from "next/link";
import { isAfter, parseISO, startOfDay } from "date-fns";
import type { TaskStatus } from "@/types/database";

function getStatusInfo(value: string) {
  const status = TASK_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getPriorityInfo(value: string) {
  const priority = TASK_PRIORITIES.find((p) => p.value === value);
  return { label: priority?.label || value, color: priority?.color };
}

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
  const task = await getTaskById(id);
  return {
    title: task ? `${task.title} | Solar Steve` : "Task Not Found",
  };
}

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = await getTaskById(id);

  if (!task) {
    notFound();
  }

  const statusInfo = getStatusInfo(task.status);
  const priorityInfo = getPriorityInfo(task.priority);
  const projectTitle = task.projects?.title || "-";
  const customerName = task.projects?.customers?.name || null;
  const assigneeName = task.users?.full_name || "Unassigned";
  const creatorName = task.creators?.full_name || null;
  const overdue = isOverdue(task.due_date, task.status);
  const checklistProgress = calculateChecklistProgress(task.checklist || []);
  const terminal = isTaskTerminal(task.status as TaskStatus);

  return (
    <div>
      <PageHeader
        title={task.title}
        description={`Project: ${projectTitle}`}
      >
        <div className="flex gap-2">
          {!terminal && (
            <Link
              href={`/tasks/${id}/edit`}
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              Edit
            </Link>
          )}
          <Link
            href="/tasks"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Back to Tasks
          </Link>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {task.description && (
            <Card>
              <CardHeader><CardTitle>Description</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{task.description}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              {checklistProgress.total > 0 && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">
                      {checklistProgress.completed} of {checklistProgress.total} complete
                    </span>
                    <span className="font-medium">{checklistProgress.percent}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${checklistProgress.percent}%` }}
                    />
                  </div>
                </div>
              )}
              <TaskChecklist taskId={id} items={task.checklist || []} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Priority</p>
                <StatusBadge label={priorityInfo.label} color={priorityInfo.color} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Assigned To</p>
                <p className="font-medium">{assigneeName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p className={`font-medium ${overdue ? "text-red-600" : ""}`}>
                  {task.due_date
                    ? `${new Date(task.due_date).toLocaleDateString("en-ZA")}${overdue ? " (Overdue)" : ""}`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Project</p>
                <p className="font-medium">
                  {task.projects ? (
                    <Link
                      href={`/projects/${task.projects.id}`}
                      className="text-primary hover:underline"
                    >
                      {projectTitle}
                    </Link>
                  ) : projectTitle}
                </p>
              </div>
              {customerName && (
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{customerName}</p>
                </div>
              )}
              {creatorName && (
                <div>
                  <p className="text-sm text-muted-foreground">Created By</p>
                  <p className="font-medium">{creatorName}</p>
                </div>
              )}
              {task.completed_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Completed At</p>
                  <p className="font-medium">
                    {new Date(task.completed_at).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">
                  {new Date(task.created_at).toLocaleDateString("en-ZA")}
                </p>
              </div>
            </CardContent>
          </Card>

          {!terminal && (
            <Card>
              <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
              <CardContent>
                <TaskStatusActions
                  taskId={id}
                  currentStatus={task.status as TaskStatus}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
