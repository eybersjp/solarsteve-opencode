import { getSystemDesignsForCurrentCompany } from "@/lib/data/system-designs";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { SYSTEM_TYPES } from "@/lib/constants";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

export const metadata = {
  title: "System Designs | Solar Steve",
};

function getSystemTypeLabel(value: string) {
  const type = SYSTEM_TYPES.find((t) => t.value === value);
  return type?.label || value;
}

type SystemDesign = Awaited<ReturnType<typeof getSystemDesignsForCurrentCompany>>[number];

const columns: ColumnDef<SystemDesign, unknown>[] = [
  {
    accessorKey: "system_type",
    header: "System Type",
    cell: ({ row }) => <StatusBadge label={getSystemTypeLabel(row.original.system_type)} />,
  },
  {
    accessorKey: "inverter_brand",
    header: "Inverter",
    cell: ({ row }) => row.original.inverter_brand
      ? `${row.original.inverter_brand} ${row.original.inverter_model || ""}`
      : "—",
  },
  {
    accessorKey: "total_pv_kwp",
    header: "PV Size",
    cell: ({ row }) => row.original.total_pv_kwp ? `${row.original.total_pv_kwp} kWp` : "—",
  },
  {
    accessorKey: "battery_capacity_kwh",
    header: "Battery",
    cell: ({ row }) => {
      if (!row.original.battery_capacity_kwh) return "—";
      const total = row.original.num_batteries
        ? row.original.battery_capacity_kwh * row.original.num_batteries
        : row.original.battery_capacity_kwh;
      return `${total} kWh`;
    },
  },
  {
    accessorKey: "est_monthly_production",
    header: "Est. Production",
    cell: ({ row }) => row.original.est_monthly_production
      ? `${row.original.est_monthly_production} kWh/mo`
      : "—",
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function DesignsPage() {
  const designs = await getSystemDesignsForCurrentCompany();

  return (
    <div>
      <PageHeader title="System Designs" description="Solar system designs and specifications">
        <Link
          href="/designs/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Design
        </Link>
      </PageHeader>
      <DataTable columns={columns} data={designs} searchKey="inverter_brand" searchPlaceholder="Search designs..." />
    </div>
  );
}
