import { getTaskFormOptions } from "@/lib/data/tasks";
import { TaskForm } from "@/components/tasks/task-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "New Task | Solar Steve",
};

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const sp = await searchParams;
  const formOptions = await getTaskFormOptions();

  return (
    <div>
      <PageHeader
        title="New Task"
        description="Create a new project task"
      >
        <Link
          href="/tasks"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Tasks
        </Link>
      </PageHeader>
      <TaskForm formOptions={formOptions} preselectedProjectId={sp.projectId} />
    </div>
  );
}
