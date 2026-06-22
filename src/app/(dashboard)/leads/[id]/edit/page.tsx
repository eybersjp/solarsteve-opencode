import { getLeadByIdForCurrentCompany } from "@/lib/data/leads";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { LeadForm } from "@/components/leads/lead-form";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLeadByIdForCurrentCompany(id);
  return {
    title: lead ? `Edit ${lead.first_name} ${lead.last_name} | Solar Steve` : "Lead Not Found",
  };
}

export default async function EditLeadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLeadByIdForCurrentCompany(id);

  if (!lead) {
    notFound();
  }

  const initialData = {
    id: lead.id,
    first_name: lead.first_name,
    last_name: lead.last_name ?? "",
    email: lead.email ?? "",
    phone: lead.phone ?? "",
    whatsapp: lead.whatsapp ?? "",
    site_address: lead.site_address ?? "",
    source: lead.source,
    status: lead.status,
    electricity_usage_kwh: lead.electricity_usage_kwh ?? undefined,
    monthly_electricity_spend: lead.monthly_electricity_spend ?? undefined,
    property_type: lead.property_type ?? "",
    solar_interest: lead.solar_interest ?? "",
    notes: lead.notes ?? "",
    follow_up_date: lead.follow_up_date ?? "",
  };

  return (
    <div>
      <PageHeader
        title="Edit Lead"
        description={`${lead.first_name} ${lead.last_name}`}
      >
        <Link
          href={`/leads/${lead.id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Lead
        </Link>
      </PageHeader>
      <LeadForm mode="edit" initialData={initialData} />
    </div>
  );
}
