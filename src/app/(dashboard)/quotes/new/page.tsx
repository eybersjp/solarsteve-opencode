import { getQuoteFormOptions } from "@/lib/data/quotes";
import { QuoteForm } from "@/components/quotes/quote-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "New Quote | Solar Steve",
};

export default async function NewQuotePage() {
  const formOptions = await getQuoteFormOptions();

  return (
    <div>
      <PageHeader
        title="New Quote"
        description="Create a new quotation"
      >
        <Link
          href="/quotes"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Quotes
        </Link>
      </PageHeader>
      <QuoteForm formOptions={formOptions} />
    </div>
  );
}
