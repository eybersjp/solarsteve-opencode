import { EquipmentForm } from "../equipment-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "Add Equipment | Solar Steve",
};

export default function NewEquipmentPage() {
  return (
    <div>
      <PageHeader title="Add Equipment" description="Add new equipment to the database">
        <Link
          href="/equipment"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Equipment
        </Link>
      </PageHeader>
      <EquipmentForm mode="create" />
    </div>
  );
}
