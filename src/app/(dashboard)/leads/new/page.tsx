import { LeadForm } from "@/components/leads/lead-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "New Lead | Solar Steve",
};

export default function NewLeadPage() {
  return (
    <div>
      <PageHeader title="New Lead" description="Add a new sales lead">
        <Link
          href="/leads"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Leads
        </Link>
      </PageHeader>
      <LeadForm mode="create" />
    </div>
  );
}
