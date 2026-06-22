import { getCustomerByIdForCurrentCompany } from "@/lib/data/customers";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CustomerForm } from "../../customer-form";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerByIdForCurrentCompany(id);
  return {
    title: customer ? `Edit ${customer.name} | Solar Steve` : "Customer Not Found",
  };
}

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerByIdForCurrentCompany(id);

  if (!customer) {
    notFound();
  }

  const initialData = {
    id: customer.id,
    name: customer.name,
    company_name: customer.company_name ?? "",
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    whatsapp: customer.whatsapp ?? "",
    address: customer.address ?? "",
    customer_type: customer.customer_type,
    notes: customer.notes ?? "",
  };

  return (
    <div>
      <PageHeader
        title="Edit Customer"
        description={customer.name}
      >
        <Link
          href={`/customers/${customer.id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Customer
        </Link>
      </PageHeader>
      <CustomerForm mode="edit" initialData={initialData} />
    </div>
  );
}
