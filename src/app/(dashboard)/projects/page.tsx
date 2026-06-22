import { getProjectsForCurrentCompany } from "@/lib/data/projects";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { PROJECT_STATUSES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import { FolderOpen } from "lucide-react";
import Link from "next/link";
import type { ProjectListData } from "@/lib/data/projects";

export const metadata = {
  title: "Projects | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = PROJECT_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

const columns: ColumnDef<ProjectListData, unknown>[] = [
  {
    accessorKey: "project_number",
    header: "Project #",
    cell: ({ row }) => (
      <Link
        href={`/projects/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        {row.original.project_number}
      </Link>
    ),
  },
  {
    accessorKey: "title",
    header: "Title",
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => row.original.customers?.name || "-",
  },
  {
    id: "quote",
    header: "Quote",
    cell: ({ row }) => row.original.quotes?.quote_number || "-",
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
    accessorKey: "installation_date",
    header: "Installation",
    cell: ({ row }) =>
      row.original.installation_date
        ? new Date(row.original.installation_date).toLocaleDateString("en-ZA")
        : "-",
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getProjectsForCurrentCompany(params);

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Manage installation projects"
      >
        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Project
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search projects..."
          basePath="/projects"
          currentSearch={params.search}
        />
        {result.data.length === 0 && !params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No projects yet</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              Create your first project from an accepted quote.
            </p>
            <Link
              href="/projects/new"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Project
            </Link>
          </div>
        ) : (
          <>
            <DataTable data={result.data} columns={columns} hidePagination />
            <PaginationControls
              currentPage={result.page}
              totalPages={result.totalPages}
              basePath="/projects"
              search={params.search}
            />
          </>
        )}
      </div>
    </div>
  );
}
