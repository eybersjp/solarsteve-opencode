import { getProjectFormOptions } from "@/lib/data/projects";
import { ProjectForm } from "@/components/projects/project-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "New Project | Solar Steve",
};

export default async function NewProjectPage() {
  const formOptions = await getProjectFormOptions();

  return (
    <div>
      <PageHeader
        title="New Project"
        description="Create a new installation project"
      >
        <Link
          href="/projects"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Projects
        </Link>
      </PageHeader>
      <ProjectForm formOptions={formOptions} />
    </div>
  );
}
