import { getCustomersForCurrentCompany } from "@/lib/data/customers";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { CUSTOMER_TYPES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import { Contact } from "lucide-react";
import Link from "next/link";
import type { Customer } from "@/types/database";

export const metadata = {
  title: "Customers | Solar Steve",
};

function getCustomerTypeLabel(value: string) {
  const type = CUSTOMER_TYPES.find((t) => t.value === value);
  return type?.label || value;
}

const columns: ColumnDef<Customer, unknown>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <Link
        href={`/customers/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: "company_name",
    header: "Company",
    cell: ({ row }) => row.original.company_name || "—",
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
    accessorKey: "customer_type",
    header: "Type",
    cell: ({ row }) => (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        {getCustomerTypeLabel(row.original.customer_type)}
      </span>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Customer Since",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getCustomersForCurrentCompany(params);

  return (
    <div>
      <PageHeader title="Customers" description="Manage your customer database">
        <Link
          href="/customers/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Customer
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search customers..."
          basePath="/customers"
          currentSearch={params.search}
        />
        {result.data.length === 0 && !params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Contact className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No customers yet</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              Add your first customer to start building your database.
            </p>
            <Link
              href="/customers/new"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Customer
            </Link>
          </div>
        ) : result.data.length === 0 && params.search ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Contact className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No customers found</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              No customers match your search. Try different keywords.
            </p>
          </div>
        ) : (
          <>
            <DataTable data={result.data} columns={columns} hidePagination />
            <PaginationControls
              currentPage={result.page}
              totalPages={result.totalPages}
              basePath="/customers"
              search={params.search}
            />
          </>
        )}
      </div>
    </div>
  );
}
