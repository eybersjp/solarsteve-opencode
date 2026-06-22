import { getSiteSurveysForCurrentCompany } from "@/lib/data/site-surveys";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTable } from "@/components/shared/data-table";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

export const metadata = {
  title: "Site Surveys | Solar Steve",
};

type SiteSurvey = Awaited<ReturnType<typeof getSiteSurveysForCurrentCompany>>[number];

const columns: ColumnDef<SiteSurvey, unknown>[] = [
  {
    accessorKey: "site_address",
    header: "Site Address",
    cell: ({ row }) => (
      <Link
        href={`/site-surveys/${row.original.id}`}
        className="font-medium text-gray-900 hover:text-primary"
      >
        {row.original.site_address}
      </Link>
    ),
  },
  {
    accessorKey: "roof_type",
    header: "Roof Type",
    cell: ({ row }) => row.original.roof_type || "—",
  },
  {
    accessorKey: "phase_type",
    header: "Phase",
    cell: ({ row }) => (
      <StatusBadge
        label={row.original.phase_type === "three_phase" ? "3-Phase" : "Single Phase"}
      />
    ),
  },
  {
    accessorKey: "avg_monthly_usage_kwh",
    header: "Usage (kWh)",
    cell: ({ row }) =>
      row.original.avg_monthly_usage_kwh
        ? `${row.original.avg_monthly_usage_kwh.toLocaleString()}`
        : "—",
  },
  {
    accessorKey: "completed_at",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge
        label={row.original.completed_at ? "Completed" : "Pending"}
        color={row.original.completed_at ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
      />
    ),
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString("en-ZA"),
  },
];

export default async function SiteSurveysPage() {
  const surveys = await getSiteSurveysForCurrentCompany();

  return (
    <div>
      <PageHeader title="Site Surveys" description="Manage site survey records">
        <Link
          href="/site-surveys/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Survey
        </Link>
      </PageHeader>

      <DataTable
        columns={columns}
        data={surveys}
        searchKey="site_address"
        searchPlaceholder="Search surveys..."
      />
    </div>
  );
}
