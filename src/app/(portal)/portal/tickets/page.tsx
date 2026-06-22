import { getPortalTickets } from "@/lib/data/support";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { TICKET_STATUSES, TASK_PRIORITIES } from "@/lib/constants";
import { formatDate } from "@/lib/formatters";
import { Headphones } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Support Tickets | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = TICKET_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getPriorityColor(value: string) {
  const p = TASK_PRIORITIES.find((pr) => pr.value === value);
  return p?.color || "bg-gray-100 text-gray-800";
}

export default async function PortalTicketsPage() {
  const tickets = await getPortalTickets();

  return (
    <div>
      <PageHeader title="Support Tickets" description="View and manage your support requests">
        <Link
          href="/portal/tickets/new"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          New Ticket
        </Link>
      </PageHeader>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Headphones className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No support tickets</h3>
          <p className="text-muted-foreground mt-1 max-w-sm">
            You haven&apos;t submitted any support tickets yet. Create one and we&apos;ll get back to you.
          </p>
          <Link
            href="/portal/tickets/new"
            className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Create Ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/portal/tickets/${ticket.id}`}
              className="block bg-white rounded-lg border border-gray-200 p-4 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono text-muted-foreground">{ticket.ticket_number}</span>
                    <StatusBadge
                      label={getStatusInfo(ticket.status).label}
                      color={getStatusInfo(ticket.status).color}
                    />
                    <StatusBadge
                      label={ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                      color={getPriorityColor(ticket.priority)}
                    />
                  </div>
                  <p className="font-medium text-gray-900 truncate">{ticket.subject || ticket.description}</p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    {ticket.projects && <span>{ticket.projects.title}</span>}
                    <span>Updated: {formatDate(ticket.updated_at)}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
