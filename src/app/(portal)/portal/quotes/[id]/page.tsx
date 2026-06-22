import { getPortalQuoteById } from "@/lib/data/portal";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QUOTE_STATUSES } from "@/lib/constants";
import { formatZAR, formatDate } from "@/lib/formatters";
import { AcceptQuoteButton } from "../accept-quote-button";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = QUOTE_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getPortalQuoteById(id);
  return {
    title: quote
      ? `Quote ${quote.quote_number} | Solar Steve`
      : "Quote Not Found",
  };
}

export default async function PortalQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getPortalQuoteById(id);

  if (!quote) {
    notFound();
  }

  const statusInfo = getStatusInfo(quote.status);
  const canAccept = ["sent", "viewed"].includes(quote.status);

  return (
    <div>
      <PageHeader
        title={`Quote ${quote.quote_number}`}
        description={`Created ${formatDate(quote.created_at)}`}
      >
        <Link
          href="/portal/quotes"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Quotes
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quote Items</CardTitle>
            </CardHeader>
            <CardContent>
              {!quote.quote_items || quote.quote_items.length === 0 ? (
                <p className="text-sm text-muted-foreground">No items</p>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between py-2 border-b font-medium text-sm text-muted-foreground">
                    <span className="flex-1">Description</span>
                    <span className="w-16 text-right">Qty</span>
                    <span className="w-24 text-right">Unit Price</span>
                    <span className="w-24 text-right">Total</span>
                  </div>
                  {quote.quote_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between py-2 border-b text-sm"
                    >
                      <span className="flex-1">{item.description}</span>
                      <span className="w-16 text-right">{item.quantity}</span>
                      <span className="w-24 text-right">
                        {formatZAR(item.unit_price)}
                      </span>
                      <span className="w-24 text-right font-medium">
                        {formatZAR(item.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {quote.terms_conditions && (
            <Card>
              <CardHeader>
                <CardTitle>Terms & Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">
                  {quote.terms_conditions}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatZAR(quote.equipment_cost)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>VAT (15%)</span>
                <span>{formatZAR(quote.vat_amount)}</span>
              </div>
              <div className="flex justify-between font-bold border-t pt-2">
                <span>Total</span>
                <span>{formatZAR(quote.total_price)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              {quote.sent_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Sent</p>
                  <p className="font-medium">{formatDate(quote.sent_at)}</p>
                </div>
              )}
              {quote.validity_date && (
                <div>
                  <p className="text-sm text-muted-foreground">Valid Until</p>
                  <p className="font-medium">{formatDate(quote.validity_date)}</p>
                </div>
              )}
              {quote.payment_terms && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Terms</p>
                  <p className="font-medium">{quote.payment_terms}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {canAccept && (
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <AcceptQuoteButton quoteId={id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
