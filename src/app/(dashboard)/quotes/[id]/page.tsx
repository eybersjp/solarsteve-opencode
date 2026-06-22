import { getQuoteById } from "@/lib/data/quotes";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QUOTE_STATUSES } from "@/lib/constants";
import { formatZAR } from "@/lib/formatters";
import { QuoteStatusActions } from "@/components/quotes/quote-status-actions";
import { LinkedDocuments } from "@/components/documents/linked-documents";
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
  const quote = await getQuoteById(id);
  return {
    title: quote
      ? `Quote ${quote.quote_number} | Solar Steve`
      : "Quote Not Found",
  };
}

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = await getQuoteById(id);

  if (!quote) {
    notFound();
  }

  const statusInfo = getStatusInfo(quote.status);
  const customerName = quote.customers?.name || "-";
  const leadName = quote.leads
    ? `${quote.leads.first_name} ${quote.leads.last_name || ""}`
    : null;
  const designInfo = quote.system_designs?.system_type || null;
  const linkedProject = quote.project;

  return (
    <div>
      <PageHeader
        title={`Quote ${quote.quote_number}`}
        description={customerName !== "-" ? customerName : leadName || ""}
      >
        <Link
          href="/quotes"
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
              {quote.quote_items.length === 0 ? (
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

          <Card>
            <CardHeader>
              <CardTitle>Linked Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">
                    {quote.customers ? (
                      <Link
                        href={`/customers/${quote.customers.id}`}
                        className="text-primary hover:underline"
                      >
                        {quote.customers.name}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lead</p>
                  <p className="font-medium">
                    {quote.leads ? (
                      <Link
                        href={`/leads/${quote.leads.id}`}
                        className="text-primary hover:underline"
                      >
                        {quote.leads.first_name} {quote.leads.last_name || ""}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    System Design
                  </p>
                  <p className="font-medium">
                    {designInfo ? (
                      <Link
                        href={`/designs/${quote.system_designs!.id}`}
                        className="text-primary hover:underline"
                      >
                        {designInfo}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Project</p>
                  <p className="font-medium">
                    {linkedProject ? (
                      <Link
                        href={`/projects/${linkedProject.id}`}
                        className="text-primary hover:underline"
                      >
                        {linkedProject.project_number}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </p>
                </div>
              </div>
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

          <LinkedDocuments entityType="quote" entityId={id} />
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
                  <p className="font-medium">
                    {new Date(quote.sent_at).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              {quote.viewed_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Viewed</p>
                  <p className="font-medium">
                    {new Date(quote.viewed_at).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              {quote.accepted_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Accepted</p>
                  <p className="font-medium">
                    {new Date(quote.accepted_at).toLocaleDateString("en-ZA")}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Valid Until</p>
                <p className="font-medium">
                  {quote.validity_date
                    ? new Date(quote.validity_date).toLocaleDateString("en-ZA")
                    : "-"}
                </p>
              </div>
              {quote.payment_terms && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Payment Terms
                  </p>
                  <p className="font-medium">{quote.payment_terms}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">
                  {new Date(quote.created_at).toLocaleDateString("en-ZA")}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <QuoteStatusActions
                quoteId={id}
                currentStatus={quote.status}
                projectId={quote.project?.id || null}
              />
            </CardContent>
          </Card>

          {quote.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{quote.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
