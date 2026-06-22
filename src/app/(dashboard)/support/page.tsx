import { getTicketsForCompany, getTicketFormOptions } from "@/lib/data/support";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { TICKET_STATUSES, TASK_PRIORITIES, TICKET_CATEGORIES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import { Headphones } from "lucide-react";
import Link from "next/link";
import type { TicketStatus, TicketCategory } from "@/types/database";
import type { TicketWithRelations } from "@/lib/data/support";

export const metadata = {
  title: "Support Tickets | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = TICKET_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getCategoryLabel(value: string) {
  const cat = TICKET_CATEGORIES.find((c) => c.value === value);
  return cat?.label || value;
}

function getPriorityColor(value: string) {
  const p = TASK_PRIORITIES.find((pr) => pr.value === value);
  return p?.color || "bg-gray-100 text-gray-800";
}

const columns: ColumnDef<TicketWithRelations, unknown>[] = [
  {
    accessorKey: "ticket_number",
    header: "Ticket #",
    cell: ({ row }) => (
      <Link
        href={`/support/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary font-mono text-sm"
      >
        {row.original.ticket_number}
      </Link>
    ),
  },
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => (
      <div className="max-w-[250px] truncate font-medium">
        {row.original.subject || row.original.description}
      </div>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => row.original.customers?.name || "-",
  },
  {
    id: "project",
    header: "Project",
    cell: ({ row }) => row.original.projects?.title || "-",
  },
  {
    accessorKey: "issue_category",
    header: "Category",
    cell: ({ row }) => getCategoryLabel(row.original.issue_category),
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <StatusBadge
        label={row.original.priority.charAt(0).toUpperCase() + row.original.priority.slice(1)}
        color={getPriorityColor(row.original.priority)}
      />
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
    id: "assignee",
    header: "Assignee",
    cell: ({ row }) => row.original.users?.full_name || <span className="text-muted-foreground">-</span>,
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    search?: string;
    status?: string;
    priority?: string;
    category?: string;
    assigned_to?: string;
  }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const sp = await searchParams;
  const formOptions = await getTicketFormOptions();

  const result = await getTicketsForCompany({
    ...params,
    status: sp.status as TicketStatus | undefined,
    priority: sp.priority || undefined,
    category: sp.category as TicketCategory | undefined,
    assigned_to: sp.assigned_to || undefined,
  });

  return (
    <div>
      <PageHeader title="Support Tickets" description="Manage after-sales support and service requests">
        <Link
          href="/support/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Ticket
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search tickets..."
          basePath="/support"
          currentSearch={params.search}
        />
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/support"
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              !sp.status && !sp.priority && !sp.category
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            }`}
          >
            All
          </Link>
          {formOptions.statuses.map((s) => (
            <Link
              key={s.value}
              href={`/support?status=${s.value}${params.search ? `&search=${params.search}` : ""}`}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                sp.status === s.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
        {result.data.length === 0 && !params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Headphones className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No support tickets</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              Support tickets will appear here once created.
            </p>
            <Link
              href="/support/new"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Ticket
            </Link>
          </div>
        ) : result.data.length === 0 && params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Headphones className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No tickets found</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">No tickets match your search.</p>
          </div>
        ) : (
          <>
            <DataTable data={result.data} columns={columns} hidePagination />
            <PaginationControls
              currentPage={result.page}
              totalPages={result.totalPages}
              basePath="/support"
              search={params.search}
            />
          </>
        )}
      </div>
    </div>
  );
}
