import { CustomerForm } from "../customer-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "New Customer | Solar Steve",
};

export default function NewCustomerPage() {
  return (
    <div>
      <PageHeader title="New Customer" description="Add a new customer to your database">
        <Link
          href="/customers"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Customers
        </Link>
      </PageHeader>
      <CustomerForm mode="create" />
    </div>
  );
}
