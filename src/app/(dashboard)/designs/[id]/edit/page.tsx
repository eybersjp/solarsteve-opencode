import { getSystemDesignByIdForCurrentCompany, getSystemDesignFormOptions } from "@/lib/data/system-designs";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const design = await getSystemDesignByIdForCurrentCompany(id);
  return {
    title: design ? `Edit Design | Solar Steve` : "Design Not Found",
  };
}

export default async function EditDesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [design, options] = await Promise.all([
    getSystemDesignByIdForCurrentCompany(id),
    getSystemDesignFormOptions(),
  ]);

  if (!design) {
    notFound();
  }

  const { DesignForm } = await import("../../design-form");

  return (
    <div>
      <PageHeader title="Edit System Design" description={`${design.inverter_brand || ""} ${design.inverter_model || ""}`}>
        <Link
          href={`/designs/${design.id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Design
        </Link>
      </PageHeader>
      <DesignForm
        mode="edit"
        initialData={design}
        leads={options.leads}
        customers={options.customers}
        panels={options.panels}
        inverters={options.inverters}
        batteries={options.batteries}
      />
    </div>
  );
}
