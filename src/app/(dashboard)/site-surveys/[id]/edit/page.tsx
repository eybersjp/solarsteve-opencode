import { getSiteSurveyByIdForCurrentCompany, getSiteSurveyFormOptions } from "@/lib/data/site-surveys";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const survey = await getSiteSurveyByIdForCurrentCompany(id);
  return {
    title: survey ? `Edit Site Survey | Solar Steve` : "Survey Not Found",
  };
}

export default async function EditSiteSurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [survey, options] = await Promise.all([
    getSiteSurveyByIdForCurrentCompany(id),
    getSiteSurveyFormOptions(),
  ]);

  if (!survey) {
    notFound();
  }

  const { SiteSurveyForm } = await import("../../site-survey-form");

  return (
    <div>
      <PageHeader title="Edit Site Survey" description={survey.site_address}>
        <Link
          href={`/site-surveys/${survey.id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Survey
        </Link>
      </PageHeader>
      <SiteSurveyForm mode="edit" initialData={survey} leads={options.leads} customers={options.customers} />
    </div>
  );
}
