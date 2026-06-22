import { getEquipmentByIdForCurrentCompany } from "@/lib/data/equipment";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipmentByIdForCurrentCompany(id);
  return {
    title: equipment ? `Edit ${equipment.brand} ${equipment.model} | Solar Steve` : "Equipment Not Found",
  };
}

export default async function EditEquipmentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipmentByIdForCurrentCompany(id);

  if (!equipment) {
    notFound();
  }

  const { EquipmentForm } = await import("../../equipment-form");

  return (
    <div>
      <PageHeader title="Edit Equipment" description={`${equipment.brand} ${equipment.model}`}>
        <Link
          href={`/equipment/${equipment.id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Equipment
        </Link>
      </PageHeader>
      <EquipmentForm mode="edit" initialData={equipment} />
    </div>
  );
}
