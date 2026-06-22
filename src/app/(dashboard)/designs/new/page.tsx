import { DesignForm } from "../design-form";
import { PageHeader } from "@/components/shared/page-header";
import { getSystemDesignFormOptions } from "@/lib/data/system-designs";
import Link from "next/link";

export const metadata = {
  title: "New System Design | Solar Steve",
};

export default async function NewDesignPage() {
  const options = await getSystemDesignFormOptions();

  return (
    <div>
      <PageHeader title="New System Design" description="Create a solar system design">
        <Link
          href="/designs"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Designs
        </Link>
      </PageHeader>
      <DesignForm
        mode="create"
        leads={options.leads}
        customers={options.customers}
        panels={options.panels}
        inverters={options.inverters}
        batteries={options.batteries}
      />
    </div>
  );
}
