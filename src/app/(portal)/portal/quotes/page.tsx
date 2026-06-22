import { getPortalQuotes } from "@/lib/data/portal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { QUOTE_STATUSES } from "@/lib/constants";
import { formatZAR, formatDate } from "@/lib/formatters";
import { FileText } from "lucide-react";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = QUOTE_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

export default async function PortalQuotesPage() {
  const quotes = await getPortalQuotes();

  return (
    <div>
      <PageHeader
        title="My Quotes"
        description="View and accept your quotes"
      />

      {quotes.length === 0 ? (
        <EmptyState
          title="No quotes yet"
          description="Your quotes will appear here once created"
          icon={FileText}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {quotes.map((quote) => {
            const statusInfo = getStatusInfo(quote.status);
            return (
              <Link key={quote.id} href={`/portal/quotes/${quote.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{quote.quote_number}</h3>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(quote.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">
                          {formatZAR(quote.total_price)}
                        </p>
                        <StatusBadge
                          label={statusInfo.label}
                          color={statusInfo.color}
                        />
                      </div>
                    </div>
                    {quote.quote_items && quote.quote_items.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {quote.quote_items.length} item
                        {quote.quote_items.length !== 1 ? "s" : ""}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
