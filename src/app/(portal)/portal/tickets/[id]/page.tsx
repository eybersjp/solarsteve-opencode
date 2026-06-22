import { getPortalTicketById } from "@/lib/data/support";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TICKET_STATUSES, TASK_PRIORITIES, TICKET_CATEGORIES } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import Link from "next/link";
import { PortalTicketReplyForm } from "./portal-ticket-reply-form";

export const metadata = {
  title: "Support Ticket | Solar Steve",
};

function getStatusInfo(value: string) {
  const status = TICKET_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

function getCategoryLabel(value: string) {
  const cat = TICKET_CATEGORIES.find((c) => c.value === value);
  return cat?.label || value;
}

function getPriorityLabel(value: string) {
  const p = TASK_PRIORITIES.find((pr) => pr.value === value);
  return p?.label || value;
}

function getPriorityColor(value: string) {
  const p = TASK_PRIORITIES.find((pr) => pr.value === value);
  return p?.color || "bg-gray-100 text-gray-800";
}

export default async function PortalTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = await getPortalTicketById(id);

  if (!ticket) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`${ticket.ticket_number}: ${ticket.subject || "Support Ticket"}`}
      >
        <Link
          href="/portal/tickets"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Tickets
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          {ticket.replies.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Replies</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {ticket.replies.map((reply) => (
                  <div key={reply.id}>
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">
                            {reply.users?.full_name || "Support Team"}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(reply.created_at)}
                          </span>
                        </div>
                        <p className="text-sm mt-1 whitespace-pre-wrap">{reply.body}</p>
                      </div>
                    </div>
                    <Separator className="mt-4" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Add a Reply</CardTitle></CardHeader>
            <CardContent>
              <PortalTicketReplyForm ticketId={ticket.id} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <StatusBadge label={getStatusInfo(ticket.status).label} color={getStatusInfo(ticket.status).color} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Priority</p>
                <StatusBadge label={getPriorityLabel(ticket.priority)} color={getPriorityColor(ticket.priority)} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <p className="font-medium">{getCategoryLabel(ticket.issue_category)}</p>
              </div>
              {ticket.projects && (
                <div>
                  <p className="text-sm text-muted-foreground">Project</p>
                  <p className="font-medium">{ticket.projects.title}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{formatDateTime(ticket.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Updated</p>
                <p className="font-medium">{formatDateTime(ticket.updated_at)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
