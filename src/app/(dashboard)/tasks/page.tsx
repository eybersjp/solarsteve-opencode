import { getTasksForCompany, getTaskFormOptions } from "@/lib/data/tasks";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { TASK_STATUSES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { isAfter, parseISO, startOfDay } from "date-fns";
import type { ProjectTask } from "@/types/database";

export const metadata = {
  title: "Tasks | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = TASK_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

type TaskRow = ProjectTask & {
  projects?: { id: string; title: string } | null;
  users?: { id: string; full_name: string } | null;
};

function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === "done") return false;
  try {
    return isAfter(startOfDay(new Date()), startOfDay(parseISO(dueDate)));
  } catch {
    return false;
  }
}

function getChecklistSummary(checklist: { completed: boolean }[] | null): string {
  if (!checklist || checklist.length === 0) return "";
  const done = checklist.filter((i) => i.completed).length;
  return `${done}/${checklist.length}`;
}

const columns: ColumnDef<TaskRow, unknown>[] = [
  {
    accessorKey: "title",
    header: "Task",
    cell: ({ row }) => (
      <div>
        <Link
          href={`/tasks/${row.original.id}`}
          className="font-medium text-gray-900 hover:text-primary"
        >
          {row.original.title}
        </Link>
        {row.original.description && (
          <div className="text-sm text-muted-foreground truncate max-w-[300px]">
            {row.original.description}
          </div>
        )}
      </div>
    ),
  },
  {
    id: "project",
    header: "Project",
    cell: ({ row }) =>
      row.original.projects ? (
        <Link
          href={`/projects/${row.original.projects.id}`}
          className="text-primary hover:underline text-sm"
        >
          {row.original.projects.title}
        </Link>
      ) : (
        "-"
      ),
  },
  {
    id: "assignee",
    header: "Assignee",
    cell: ({ row }) =>
      row.original.users?.full_name || (
        <span className="text-muted-foreground">-</span>
      ),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => {
      const colorMap: Record<string, string> = {
        low: "bg-gray-100 text-gray-800",
        medium: "bg-yellow-100 text-yellow-800",
        high: "bg-orange-100 text-orange-800",
        critical: "bg-red-100 text-red-800",
      };
      return (
        <StatusBadge
          label={row.original.priority.charAt(0).toUpperCase() + row.original.priority.slice(1)}
          color={colorMap[row.original.priority] || "bg-gray-100 text-gray-800"}
        />
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const info = getStatusInfo(row.original.status);
      return <StatusBadge label={info.label} color={info.color} />;
    },
  },
  {
    id: "checklist",
    header: "Checklist",
    cell: ({ row }) => {
      const summary = getChecklistSummary(row.original.checklist);
      return summary ? (
        <span className="text-sm text-muted-foreground">{summary}</span>
      ) : (
        "-"
      );
    },
  },
  {
    accessorKey: "due_date",
    header: "Due Date",
    cell: ({ row }) => {
      const overdue = isOverdue(row.original.due_date, row.original.status);
      return (
        <span className={overdue ? "text-red-600 font-medium" : ""}>
          {row.original.due_date
            ? new Date(row.original.due_date).toLocaleDateString("en-ZA")
            : "-"}
          {overdue && " ⚠"}
        </span>
      );
    },
  },
];

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string; status?: string; project_id?: string; my_tasks?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const sp = await searchParams;
  const result = await getTasksForCompany({
    ...params,
    status: sp.status as import("@/types/database").TaskStatus | undefined,
    project_id: sp.project_id,
    my_tasks: sp.my_tasks === "1" || undefined,
  });
  const formOptions = await getTaskFormOptions();

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Manage project tasks"
      >
        <div className="flex gap-2">
          <Link
            href="/tasks/my"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            My Tasks
          </Link>
          <Link
            href="/tasks/workload"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Workload
          </Link>
          <Link
            href="/tasks/new"
            className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium"
          >
            New Task
          </Link>
        </div>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search tasks..."
          basePath="/tasks"
          currentSearch={params.search}
        />
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/tasks"
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              !sp.status && !sp.my_tasks
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            All
          </Link>
          {formOptions.statuses.map((s) => (
            <Link
              key={s.value}
              href={`/tasks?status=${s.value}${params.search ? `&search=${params.search}` : ""}`}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                sp.status === s.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {s.label}
            </Link>
          ))}
          <Link
            href={`/tasks?my_tasks=1${params.search ? `&search=${params.search}` : ""}`}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              sp.my_tasks === "1"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            My Tasks
          </Link>
        </div>
        <DataTable data={result.data} columns={columns} hidePagination />
        <PaginationControls
          currentPage={result.page}
          totalPages={result.totalPages}
          basePath="/tasks"
          search={params.search}
        />
      </div>
    </div>
  );
}
