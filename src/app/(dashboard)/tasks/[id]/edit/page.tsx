import { getTaskById, getTaskFormOptions } from "@/lib/data/tasks";
import { notFound } from "next/navigation";
import { TaskForm } from "@/components/tasks/task-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = await getTaskById(id);
  return {
    title: task ? `Edit ${task.title} | Solar Steve` : "Task Not Found",
  };
}

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [task, formOptions] = await Promise.all([
    getTaskById(id),
    getTaskFormOptions(),
  ]);

  if (!task) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Edit: ${task.title}`}
        description="Update task details"
      >
        <Link
          href={`/tasks/${id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Task
        </Link>
      </PageHeader>
      <TaskForm formOptions={formOptions} initialData={task} />
    </div>
  );
}
