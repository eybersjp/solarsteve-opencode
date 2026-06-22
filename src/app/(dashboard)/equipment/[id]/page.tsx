import { getEquipmentByIdForCurrentCompany } from "@/lib/data/equipment";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EQUIPMENT_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/calculations";
import { ArchiveEquipmentButton } from "../archive-equipment-button";
import Link from "next/link";

function getCategoryLabel(cat: string) {
  return EQUIPMENT_CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipmentByIdForCurrentCompany(id);
  return {
    title: equipment ? `${equipment.brand} ${equipment.model} | Solar Steve` : "Equipment Not Found",
  };
}

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipmentByIdForCurrentCompany(id);

  if (!equipment) {
    notFound();
  }

  const margin = equipment.cost_price && equipment.selling_price
    ? equipment.selling_price - equipment.cost_price
    : null;

  const marginPercent = margin && equipment.selling_price
    ? ((margin / equipment.selling_price) * 100).toFixed(1)
    : null;

  return (
    <div>
      <PageHeader
        title={`${equipment.brand} ${equipment.model}`}
        description={getCategoryLabel(equipment.category)}
      >
        <div className="flex gap-2">
          <Link
            href={`/equipment/${equipment.id}/edit`}
            className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Edit Equipment
          </Link>
          <Link
            href="/equipment"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Back to Equipment
          </Link>
          <ArchiveEquipmentButton equipmentId={equipment.id} />
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Equipment Details</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Brand</p><p className="font-medium">{equipment.brand}</p></div>
              <div><p className="text-muted-foreground">Model</p><p className="font-medium">{equipment.model}</p></div>
              <div><p className="text-muted-foreground">Category</p><StatusBadge label={getCategoryLabel(equipment.category)} /></div>
              <div><p className="text-muted-foreground">Size/Rating</p><p className="font-medium">{equipment.size_rating || "—"}</p></div>
              <div><p className="text-muted-foreground">Supplier</p><p className="font-medium">{equipment.supplier || "—"}</p></div>
              <div><p className="text-muted-foreground">Warranty</p><p className="font-medium">{equipment.warranty_period || "—"}</p></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pricing</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Cost Price</p><p className="font-medium">{equipment.cost_price ? formatCurrency(equipment.cost_price) : "—"}</p></div>
              <div><p className="text-muted-foreground">Selling Price</p><p className="font-medium text-green-600">{equipment.selling_price ? formatCurrency(equipment.selling_price) : "—"}</p></div>
              {margin !== null && (
                <div><p className="text-muted-foreground">Margin</p><p className="font-medium">{formatCurrency(margin)} ({marginPercent}%)</p></div>
              )}
            </div>
          </CardContent>
        </Card>

        {equipment.notes && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{equipment.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
