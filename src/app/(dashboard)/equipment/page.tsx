import { getEquipmentForCurrentCompany } from "@/lib/data/equipment";
import { parsePaginationParams } from "@/lib/data/pagination";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SearchInput } from "@/components/shared/search-input";
import { EQUIPMENT_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/calculations";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { Equipment } from "@/types/database";

export const metadata = {
  title: "Equipment Database | Solar Steve",
};

function getCategoryLabel(cat: string) {
  return EQUIPMENT_CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

const columns: ColumnDef<Equipment, unknown>[] = [
  {
    accessorKey: "brand",
    header: "Equipment",
    cell: ({ row }) => (
      <Link
        href={`/equipment/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        <div>{row.original.brand} {row.original.model}</div>
        {row.original.size_rating && (
          <div className="text-sm text-muted-foreground">{row.original.size_rating}</div>
        )}
      </Link>
    ),
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => <StatusBadge label={getCategoryLabel(row.original.category)} />,
  },
  {
    accessorKey: "cost_price",
    header: "Cost Price",
    cell: ({ row }) => row.original.cost_price ? formatCurrency(row.original.cost_price) : "—",
  },
  {
    accessorKey: "selling_price",
    header: "Sell Price",
    cell: ({ row }) => row.original.selling_price ? formatCurrency(row.original.selling_price) : "—",
  },
  {
    accessorKey: "supplier",
    header: "Supplier",
    cell: ({ row }) => row.original.supplier || "—",
  },
  {
    accessorKey: "warranty_period",
    header: "Warranty",
    cell: ({ row }) => row.original.warranty_period || "—",
  },
];

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string; search?: string }>;
}) {
  const params = parsePaginationParams(await searchParams);
  const result = await getEquipmentForCurrentCompany(params);

  return (
    <div>
      <PageHeader title="Equipment Database" description="Manage solar equipment inventory">
        <Link
          href="/equipment/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          Add Equipment
        </Link>
      </PageHeader>
      <div className="space-y-4">
        <SearchInput
          placeholder="Search equipment..."
          basePath="/equipment"
          currentSearch={params.search}
        />
        <DataTable columns={columns} data={result.data} hidePagination />
        <PaginationControls
          currentPage={result.page}
          totalPages={result.totalPages}
          basePath="/equipment"
          search={params.search}
        />
      </div>
    </div>
  );
}
