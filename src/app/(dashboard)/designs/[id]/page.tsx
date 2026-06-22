import { getSystemDesignByIdForCurrentCompany } from "@/lib/data/system-designs";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SYSTEM_TYPES, SOUTH_AFRICAN_TARIFF, DEFAULT_SUN_HOURS, DEFAULT_SYSTEM_EFFICIENCY } from "@/lib/constants";
import { formatCurrency } from "@/lib/calculations";
import Link from "next/link";

function getSystemTypeLabel(value: string) {
  const type = SYSTEM_TYPES.find((t) => t.value === value);
  return type?.label || value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const design = await getSystemDesignByIdForCurrentCompany(id);
  return {
    title: design
      ? `${getSystemTypeLabel(design.system_type)} Design | Solar Steve`
      : "Design Not Found",
  };
}

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const design = await getSystemDesignByIdForCurrentCompany(id);

  if (!design) {
    notFound();
  }

  const totalBatteryKwh = design.battery_capacity_kwh && design.num_batteries
    ? design.battery_capacity_kwh * design.num_batteries
    : design.battery_capacity_kwh;

  const totalPvKwp = design.total_pv_kwp ||
    (design.num_panels && design.panel_wattage
      ? (design.num_panels * design.panel_wattage) / 1000
      : null);

  const estDaily = design.est_daily_production ||
    (totalPvKwp ? totalPvKwp * DEFAULT_SUN_HOURS * DEFAULT_SYSTEM_EFFICIENCY : null);

  const estMonthly = design.est_monthly_production ||
    (estDaily ? estDaily * 30 : null);

  const estSavings = design.est_savings ||
    (estMonthly ? estMonthly * SOUTH_AFRICAN_TARIFF : null);

  return (
    <div>
      <PageHeader
        title={`${getSystemTypeLabel(design.system_type)} System Design`}
        description={`${design.inverter_brand || "Unknown"} ${design.inverter_model || ""}`}
      >
        <div className="flex gap-2">
          <Link
            href={`/designs/${design.id}/edit`}
            className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Edit Design
          </Link>
          <Link
            href="/designs"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Back to Designs
          </Link>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Inverter</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Brand</p><p className="font-medium">{design.inverter_brand || "—"}</p></div>
              <div><p className="text-muted-foreground">Model</p><p className="font-medium">{design.inverter_model || "—"}</p></div>
              <div><p className="text-muted-foreground">Size</p><p className="font-medium">{design.inverter_size_kw ? `${design.inverter_size_kw} kW` : "—"}</p></div>
              <div><p className="text-muted-foreground">Quantity</p><p className="font-medium">{design.num_inverters}</p></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Battery Storage</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Brand</p><p className="font-medium">{design.battery_brand || "—"}</p></div>
              <div><p className="text-muted-foreground">Model</p><p className="font-medium">{design.battery_model || "—"}</p></div>
              <div><p className="text-muted-foreground">Capacity</p><p className="font-medium">{totalBatteryKwh ? `${totalBatteryKwh} kWh` : "—"}</p></div>
              <div><p className="text-muted-foreground">Quantity</p><p className="font-medium">{design.num_batteries}</p></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Solar Panels</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Brand</p><p className="font-medium">{design.panel_brand || "—"}</p></div>
              <div><p className="text-muted-foreground">Wattage</p><p className="font-medium">{design.panel_wattage ? `${design.panel_wattage}W` : "—"}</p></div>
              <div><p className="text-muted-foreground">Total PV</p><p className="font-medium">{totalPvKwp ? `${totalPvKwp} kWp` : "—"}</p></div>
              <div><p className="text-muted-foreground">Panels</p><p className="font-medium">{design.num_panels || "—"}</p></div>
            </div>
            {design.mounting_type && (
              <div className="text-sm"><p className="text-muted-foreground">Mounting</p><p className="font-medium">{design.mounting_type}</p></div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Estimates</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Daily Production</p><p className="font-medium">{estDaily ? `${estDaily.toFixed(1)} kWh` : "—"}</p></div>
              <div><p className="text-muted-foreground">Monthly Production</p><p className="font-medium">{estMonthly ? `${estMonthly.toFixed(0)} kWh` : "—"}</p></div>
              <div><p className="text-muted-foreground">Est. Monthly Savings</p><p className="font-medium text-green-600">{estSavings ? formatCurrency(estSavings) : "—"}</p></div>
              <div><p className="text-muted-foreground">System Type</p><StatusBadge label={getSystemTypeLabel(design.system_type)} /></div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">* Estimates based on {DEFAULT_SUN_HOURS} peak sun hours, {DEFAULT_SYSTEM_EFFICIENCY * 100}% efficiency, R{SOUTH_AFRICAN_TARIFF}/kWh tariff</p>
          </CardContent>
        </Card>

        {(design.backup_load_notes || design.technical_notes) && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {design.backup_load_notes && (
                <div className="text-sm"><p className="text-muted-foreground">Backup Load Notes</p><p className="font-medium whitespace-pre-wrap">{design.backup_load_notes}</p></div>
              )}
              {design.technical_notes && (
                <div className="text-sm"><p className="text-muted-foreground">Technical Notes</p><p className="font-medium whitespace-pre-wrap">{design.technical_notes}</p></div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
