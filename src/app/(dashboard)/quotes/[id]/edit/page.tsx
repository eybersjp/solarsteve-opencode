import { getQuoteById, getQuoteFormOptions } from "@/lib/data/quotes";
import { notFound, redirect } from "next/navigation";
import { QuoteForm } from "@/components/quotes/quote-form";
import { PageHeader } from "@/components/shared/page-header";
import Link from "next/link";

export const metadata = {
  title: "Edit Quote | Solar Steve",
};

export default async function EditQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getQuoteById(id);
  const formOptions = await getQuoteFormOptions();

  if (!quote) {
    notFound();
  }

  if (quote.status !== "draft") {
    redirect(`/quotes/${id}`);
  }

  return (
    <div>
      <PageHeader
        title={`Edit Quote ${quote.quote_number}`}
        description="Modify draft quote"
      >
        <Link
          href={`/quotes/${id}`}
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Quote
        </Link>
      </PageHeader>
      <QuoteForm
        formOptions={formOptions}
        initialData={{
          lead_id: quote.lead_id || undefined,
          customer_id: quote.customer_id || undefined,
          design_id: quote.design_id || undefined,
        }}
      />
    </div>
  );
}
