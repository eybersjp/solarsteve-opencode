import { getLeadsForCurrentCompany } from "@/lib/data/leads";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { LEAD_STATUSES, LEAD_SOURCES } from "@/lib/constants";
import { formatZAR } from "@/lib/formatters";
import { ColumnDef } from "@tanstack/react-table";
import { Users } from "lucide-react";
import Link from "next/link";
import type { Lead } from "@/types/database";

export const metadata = {
  title: "Leads | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = LEAD_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getSourceLabel(value: string) {
  const source = LEAD_SOURCES.find((s) => s.value === value);
  return source?.label || value;
}

const columns: ColumnDef<Lead, unknown>[] = [
  {
    accessorKey: "first_name",
    header: "Name",
    cell: ({ row }) => (
      <Link
        href={`/leads/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        {row.original.first_name} {row.original.last_name}
      </Link>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "monthly_electricity_spend",
    header: "Est. Value",
    cell: ({ row }) => (
      <span className="text-sm">{formatZAR(row.original.monthly_electricity_spend)}</span>
    ),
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
    accessorKey: "source",
    header: "Source",
    cell: ({ row }) => <StatusBadge label={getSourceLabel(row.original.source)} />,
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getLeadsForCurrentCompany(params);

  return (
    <div>
      <PageHeader title="Leads" description="Manage your sales leads and prospects">
        <Link
          href="/leads/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Lead
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search leads..."
          basePath="/leads"
          currentSearch={params.search}
        />
        {result.data.length === 0 && !params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No leads yet</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              Create your first lead to start tracking sales prospects.
            </p>
            <Link
              href="/leads/new"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Lead
            </Link>
          </div>
        ) : result.data.length === 0 && params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No leads found</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              No leads match your search. Try different keywords.
            </p>
          </div>
        ) : (
          <>
            <DataTable data={result.data} columns={columns} hidePagination />
            <PaginationControls
              currentPage={result.page}
              totalPages={result.totalPages}
              basePath="/leads"
              search={params.search}
            />
          </>
        )}
      </div>
    </div>
  );
}
