import { SiteSurveyForm } from "../site-survey-form";
import { PageHeader } from "@/components/shared/page-header";
import { getSiteSurveyFormOptions } from "@/lib/data/site-surveys";
import Link from "next/link";

export const metadata = {
  title: "New Site Survey | Solar Steve",
};

export default async function NewSiteSurveyPage() {
  const options = await getSiteSurveyFormOptions();

  return (
    <div>
      <PageHeader title="New Site Survey" description="Complete a site survey form">
        <Link
          href="/site-surveys"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Surveys
        </Link>
      </PageHeader>
      <SiteSurveyForm mode="create" leads={options.leads} customers={options.customers} />
    </div>
  );
}
