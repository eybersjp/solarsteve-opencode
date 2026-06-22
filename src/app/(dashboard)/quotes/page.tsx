import { getQuotesForCurrentCompany } from "@/lib/data/quotes";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { QUOTE_STATUSES } from "@/lib/constants";
import { formatZAR } from "@/lib/formatters";
import { ColumnDef } from "@tanstack/react-table";
import { FileText } from "lucide-react";
import Link from "next/link";
import type { QuoteListData } from "@/lib/data/quotes";

export const metadata = {
  title: "Quotes | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = QUOTE_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

const columns: ColumnDef<QuoteListData, unknown>[] = [
  {
    accessorKey: "quote_number",
    header: "Quote #",
    cell: ({ row }) => (
      <Link
        href={`/quotes/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        {row.original.quote_number}
      </Link>
    ),
  },
  {
    id: "customer_or_lead",
    header: "Customer / Lead",
    cell: ({ row }) =>
      row.original.customers?.name ||
      (row.original.leads
        ? `${row.original.leads.first_name} ${row.original.leads.last_name || ""}`
        : "-"),
  },
  {
    id: "design",
    header: "Design",
    cell: ({ row }) =>
      row.original.system_designs?.system_type || "-",
  },
  {
    id: "items",
    header: "Items",
    cell: () => <span>-</span>,
  },
  {
    accessorKey: "total_price",
    header: "Total",
    cell: ({ row }) => formatZAR(row.original.total_price),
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
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) =>
      new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function QuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getQuotesForCurrentCompany(params);

  return (
    <div>
      <PageHeader title="Quotes" description="Manage quotations and proposals">
        <Link
          href="/quotes/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Quote
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search quotes..."
          basePath="/quotes"
          currentSearch={params.search}
        />
        {result.data.length === 0 && !params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No quotes yet</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              Create your first quotation to start tracking sales.
            </p>
            <Link
              href="/quotes/new"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Quote
            </Link>
          </div>
        ) : (
          <>
            <DataTable data={result.data} columns={columns} hidePagination />
            <PaginationControls
              currentPage={result.page}
              totalPages={result.totalPages}
              basePath="/quotes"
              search={params.search}
            />
          </>
        )}
      </div>
    </div>
  );
}
