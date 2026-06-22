import { getMyTasks } from "@/lib/data/tasks";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_STATUSES } from "@/lib/constants";
import { isAfter, parseISO, startOfDay, isToday, isFuture } from "date-fns";
import Link from "next/link";
import type { TaskWithProject } from "@/lib/data/tasks";

export const metadata = {
  title: "My Tasks | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = TASK_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === "done" || status === "cancelled") return false;
  try {
    return isAfter(startOfDay(new Date()), startOfDay(parseISO(dueDate)));
  } catch {
    return false;
  }
}

function TaskCard({ task }: { task: TaskWithProject }) {
  const statusInfo = getStatusInfo(task.status);
  const overdue = isOverdue(task.due_date, task.status);
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex-1 min-w-0">
        <Link
          href={`/tasks/${task.id}`}
          className="text-sm font-medium hover:text-primary"
        >
          {task.title}
        </Link>
        {task.projects && (
          <p className="text-xs text-muted-foreground truncate">
            {task.projects.title}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 ml-4">
        {task.due_date && (
          <span className={`text-xs whitespace-nowrap ${overdue ? "text-red-600 font-medium" : "text-muted-foreground"}`}>
            {new Date(task.due_date).toLocaleDateString("en-ZA")}
            {overdue && " ⚠"}
          </span>
        )}
        <StatusBadge label={statusInfo.label} color={statusInfo.color} />
      </div>
    </div>
  );
}

export default async function MyTasksPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getMyTasks({ ...params, pageSize: 100 });

  const now = startOfDay(new Date());
  const overdue: TaskWithProject[] = [];
  const dueToday: TaskWithProject[] = [];
  const upcoming: TaskWithProject[] = [];
  const noDueDate: TaskWithProject[] = [];

  for (const task of result.data) {
    if (task.status === "done" || task.status === "cancelled") {
      noDueDate.push(task);
      continue;
    }
    if (!task.due_date) {
      noDueDate.push(task);
      continue;
    }
    try {
      const due = startOfDay(parseISO(task.due_date));
      if (isAfter(now, due)) {
        overdue.push(task);
      } else if (isToday(due)) {
        dueToday.push(task);
      } else if (isFuture(due)) {
        upcoming.push(task);
      } else {
        noDueDate.push(task);
      }
    } catch {
      noDueDate.push(task);
    }
  }

  const hasTasks = result.data.length > 0;

  return (
    <div>
      <PageHeader title="My Tasks" description="Tasks assigned to you">
        <Link
          href="/tasks"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          All Tasks
        </Link>
      </PageHeader>

      {!hasTasks ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No tasks assigned to you yet.</p>
            <Link
              href="/tasks"
              className="text-sm text-primary hover:underline mt-2 inline-block"
            >
              View all tasks
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {overdue.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Overdue ({overdue.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {overdue.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </CardContent>
            </Card>
          )}

          {dueToday.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Due Today ({dueToday.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {dueToday.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </CardContent>
            </Card>
          )}

          {upcoming.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Upcoming ({upcoming.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {upcoming.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </CardContent>
            </Card>
          )}

          {noDueDate.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Other ({noDueDate.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {noDueDate.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
