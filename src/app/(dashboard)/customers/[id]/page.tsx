import { getCustomerByIdForCurrentCompany } from "@/lib/data/customers";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { LEAD_STATUSES, CUSTOMER_TYPES } from "@/lib/constants";
import { LinkedDocuments } from "@/components/documents/linked-documents";
import Link from "next/link";

function getCustomerTypeLabel(value: string) {
  const type = CUSTOMER_TYPES.find((t) => t.value === value);
  return type?.label || value;
}

function getLeadStatusLabel(value: string) {
  const status = LEAD_STATUSES.find((s) => s.value === value);
  return status?.label || value;
}

function getLeadStatusColor(value: string) {
  const status = LEAD_STATUSES.find((s) => s.value === value);
  return status?.color || "bg-gray-100 text-gray-800";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerByIdForCurrentCompany(id);
  return {
    title: customer ? `${customer.name} | Solar Steve` : "Customer Not Found",
  };
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerByIdForCurrentCompany(id);

  if (!customer) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={customer.name}
        description={customer.company_name || customer.email || ""}
      >
        <Link
          href="/customers"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Customers
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-500">Email</label>
                <p className="text-gray-900">{customer.email || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Phone</label>
                <p className="text-gray-900">{customer.phone || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">WhatsApp</label>
                <p className="text-gray-900">{customer.whatsapp || "—"}</p>
              </div>
              <div>
                <label className="text-sm text-gray-500">Address</label>
                <p className="text-gray-900">{customer.address || "—"}</p>
              </div>
            </div>
          </div>

          {customer.notes && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{customer.notes}</p>
            </div>
          )}

          {customer.leads && customer.leads.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Linked Leads ({customer.leads.length})
              </h2>
              <div className="space-y-3">
                {customer.leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <Link
                        href={`/leads/${lead.id}`}
                        className="text-primary hover:underline font-medium"
                      >
                        {lead.first_name} {lead.last_name || ""}
                      </Link>
                      {lead.email && (
                        <p className="text-sm text-gray-500">{lead.email}</p>
                      )}
                    </div>
                    <StatusBadge
                      label={getLeadStatusLabel(lead.status)}
                      color={getLeadStatusColor(lead.status)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {customer.activity && customer.activity.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity</h2>
              <div className="space-y-3">
                {customer.activity.map((a) => (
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

          <LinkedDocuments entityType="customer" entityId={id} />
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Info</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Type</span>
                <span className="text-sm text-gray-900">
                  {getCustomerTypeLabel(customer.customer_type)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Company</span>
                <span className="text-sm text-gray-900">{customer.company_name || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Customer Since</span>
                <span className="text-sm text-gray-900">
                  {new Date(customer.created_at).toLocaleDateString("en-ZA")}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-3">
            <Link
              href={`/customers/${customer.id}/edit`}
              className="w-full inline-flex justify-center items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Edit Customer
            </Link>
            <Link
              href={`/leads/new?customer=${customer.id}`}
              className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Create Lead for Customer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
