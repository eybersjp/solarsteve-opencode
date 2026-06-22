import { getSiteSurveyByIdForCurrentCompany } from "@/lib/data/site-surveys";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const survey = await getSiteSurveyByIdForCurrentCompany(id);
  return {
    title: survey ? `Site Survey | Solar Steve` : "Survey Not Found",
  };
}

export default async function SiteSurveyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const survey = await getSiteSurveyByIdForCurrentCompany(id);

  if (!survey) {
    notFound();
  }

  const loadTags: string[] = [];
  if (survey.geysers) loadTags.push("Geysers");
  if (survey.underfloor_heating) loadTags.push("Underfloor Heating");
  if (survey.pool_pump) loadTags.push("Pool Pump");
  if (survey.air_conditioners) loadTags.push("Air Conditioners");
  if (survey.generator_present) loadTags.push("Generator");

  return (
    <div>
      <PageHeader
        title="Site Survey Details"
        description={survey.site_address}
      >
        <div className="flex gap-2">
          <Link
            href={`/site-surveys/${survey.id}/edit`}
            className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Edit Survey
          </Link>
          <Link
            href="/site-surveys"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Back to Surveys
          </Link>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Roof Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Roof Type</p><p className="font-medium">{survey.roof_type || "—"}</p></div>
              <div><p className="text-muted-foreground">Condition</p><p className="font-medium">{survey.roof_condition || "—"}</p></div>
              <div><p className="text-muted-foreground">Orientation</p><p className="font-medium">{survey.roof_orientation || "—"}</p></div>
              <div><p className="text-muted-foreground">Available Space</p><p className="font-medium">{survey.available_roof_space ? `${survey.available_roof_space} m²` : "—"}</p></div>
            </div>
            {survey.shading_notes && (
              <div className="text-sm"><p className="text-muted-foreground">Shading Notes</p><p className="font-medium">{survey.shading_notes}</p></div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Electrical Details</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Phase Type</p><StatusBadge label={survey.phase_type === "three_phase" ? "3-Phase" : "Single Phase"} /></div>
              <div><p className="text-muted-foreground">DB Board</p><p className="font-medium">{survey.db_board_condition || "—"}</p></div>
              <div><p className="text-muted-foreground">Main Breaker</p><p className="font-medium">{survey.main_breaker_size || "—"}</p></div>
              <div><p className="text-muted-foreground">Monthly Usage</p><p className="font-medium">{survey.avg_monthly_usage_kwh ? `${survey.avg_monthly_usage_kwh.toLocaleString()} kWh` : "—"}</p></div>
            </div>
            {(survey.existing_inverter || survey.existing_battery || survey.existing_panels) && (
              <div className="text-sm border-t pt-3 mt-3">
                <p className="text-muted-foreground mb-2">Existing Equipment</p>
                {survey.existing_inverter && <p>Inverter: {survey.existing_inverter}</p>}
                {survey.existing_battery && <p>Battery: {survey.existing_battery}</p>}
                {survey.existing_panels && <p>Panels: {survey.existing_panels}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Loads & Requirements</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {loadTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {loadTags.map((tag) => (
                  <StatusBadge key={tag} label={tag} />
                ))}
              </div>
            )}
            {survey.backup_requirements && (
              <div className="text-sm"><p className="text-muted-foreground">Backup Requirements</p><p className="font-medium">{survey.backup_requirements}</p></div>
            )}
            {survey.critical_loads && (
              <div className="text-sm"><p className="text-muted-foreground">Critical Loads</p><p className="font-medium">{survey.critical_loads}</p></div>
            )}
            {survey.special_loads && (
              <div className="text-sm"><p className="text-muted-foreground">Special Loads</p><p className="font-medium">{survey.special_loads}</p></div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Status & Notes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm">
              <p className="text-muted-foreground">Status</p>
              <StatusBadge
                label={survey.completed_at ? "Completed" : "Pending"}
                color={survey.completed_at ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
              />
            </div>
            {survey.completed_at && (
              <div className="text-sm"><p className="text-muted-foreground">Completed</p><p className="font-medium">{new Date(survey.completed_at).toLocaleDateString("en-ZA")}</p></div>
            )}
            {survey.technician_notes && (
              <div className="text-sm"><p className="text-muted-foreground">Technician Notes</p><p className="font-medium whitespace-pre-wrap">{survey.technician_notes}</p></div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
