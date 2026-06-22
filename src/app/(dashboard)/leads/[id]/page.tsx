import { getLeadByIdForCurrentCompany } from "@/lib/data/leads";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LEAD_STATUSES, LEAD_SOURCES } from "@/lib/constants";
import { LeadStatusActions } from "@/components/leads/lead-status-actions";
import type { LeadStatus } from "@/types/database";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = LEAD_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getSourceLabel(value: string) {
  const source = LEAD_SOURCES.find((s) => s.value === value);
  return source?.label || value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLeadByIdForCurrentCompany(id);
  return {
    title: lead
      ? `${lead.first_name} ${lead.last_name} | Solar Steve`
      : "Lead Not Found",
  };
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await getLeadByIdForCurrentCompany(id);

  if (!lead) {
    notFound();
  }

  const statusInfo = getStatusInfo(lead.status);
  const sourceLabel = getSourceLabel(lead.source);

  return (
    <div>
      <PageHeader
        title={`${lead.first_name} ${lead.last_name || ""}`}
        description={lead.email || lead.phone || ""}
      >
        <Link
          href="/leads"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Leads
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Email</label>
                <p className="text-gray-900">{lead.email || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Phone</label>
                <p className="text-gray-900">{lead.phone || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">WhatsApp</label>
                <p className="text-gray-900">{lead.whatsapp || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Site Address</label>
                <p className="text-gray-900">{lead.site_address || "—"}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Solar Requirements</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Electricity Usage</label>
                <p className="text-gray-900">{lead.electricity_usage_kwh ? `${lead.electricity_usage_kwh} kWh` : "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Monthly Spend</label>
                <p className="text-gray-900">{lead.monthly_electricity_spend ? `R ${lead.monthly_electricity_spend.toLocaleString()}` : "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Property Type</label>
                <p className="text-gray-900">{lead.property_type || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Interest</label>
                <p className="text-gray-900">{lead.solar_interest || "—"}</p>
              </div>
            </div>
          </div>

          {lead.customer && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Linked Customer</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Name</label>
                  <Link href={`/customers/${lead.customer.id}`} className="text-primary hover:underline font-medium">
                    {lead.customer.name}
                  </Link>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Email</label>
                  <p className="text-gray-900">{lead.customer.email || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Phone</label>
                  <p className="text-gray-900">{lead.customer.phone || "—"}</p>
                </div>
              </div>
            </div>
          )}

          {lead.notes && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{lead.notes}</p>
            </div>
          )}

          {lead.activity && lead.activity.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity</h2>
              <div className="space-y-3">
                {lead.activity.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 text-sm">
                    <div className="flex-1">
                      <p className="text-gray-700 capitalize">{a.action.replace(/_/g, " ")}</p>
                      <p className="text-gray-400 text-xs">
                        {new Date(a.created_at).toLocaleDateString("en-ZA", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Lead Info</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Status</span>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Source</span>
                <StatusBadge label={sourceLabel} />
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Follow-up</span>
                <span className="text-sm text-gray-900">
                  {lead.follow_up_date ? new Date(lead.follow_up_date).toLocaleDateString("en-ZA") : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Created</span>
                <span className="text-sm text-gray-900">
                  {new Date(lead.created_at).toLocaleDateString("en-ZA")}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
            <LeadStatusActions
              leadId={lead.id}
              currentStatus={lead.status as LeadStatus}
              customerId={lead.customer_id}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
