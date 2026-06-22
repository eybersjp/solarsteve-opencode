import { getTicketById } from "@/lib/data/support";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TICKET_STATUSES, TASK_PRIORITIES, TICKET_CATEGORIES } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import Link from "next/link";
import { TicketStatusActions } from "./ticket-status-actions";
import { TicketAssignment } from "./ticket-assignment";
import { TicketReplyForm } from "./ticket-reply-form";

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

export default async function SupportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = await getTicketById(id);

  if (!ticket) {
    notFound();
  }

  const statusInfo = getStatusInfo(ticket.status);
  const customerName = ticket.customers?.name || "—";
  const projectName = ticket.projects?.title || null;
  const assigneeName = ticket.users?.full_name || null;

  return (
    <div>
      <PageHeader
        title={`${ticket.ticket_number}: ${ticket.subject || "Support Ticket"}`}
        description={`${getCategoryLabel(ticket.issue_category)} — ${customerName}`}
      >
        <Link
          href="/support"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          Back to Tickets
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          {ticket.replies && ticket.replies.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {ticket.replies.map((reply) => (
                  <div key={reply.id}>
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">
                              {reply.users?.full_name || "System"}
                            </p>
                            {reply.visibility === "internal" ? (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                                Internal Note
                              </span>
                            ) : (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-medium">
                                Customer Visible
                              </span>
                            )}
                          </div>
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
            <CardHeader><CardTitle>Add Reply</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">INTERNAL NOTE</p>
                <TicketReplyForm ticketId={ticket.id} visibility="internal" />
              </div>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">CUSTOMER REPLY</p>
                <TicketReplyForm ticketId={ticket.id} visibility="customer" />
              </div>
            </CardContent>
          </Card>

          {ticket.resolution && (
            <Card>
              <CardHeader><CardTitle>Resolution</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{ticket.resolution}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <StatusBadge label={statusInfo.label} color={statusInfo.color} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Priority</p>
                <StatusBadge label={getPriorityLabel(ticket.priority)} color={getPriorityColor(ticket.priority)} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Category</p>
                <p className="font-medium">{getCategoryLabel(ticket.issue_category)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Source</p>
                <p className="font-medium capitalize">{ticket.source || "Internal"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{customerName}</p>
              </div>
              {projectName && (
                <div>
                  <p className="text-sm text-muted-foreground">Project</p>
                  <p className="font-medium">{projectName}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground">Assignee</p>
                <p className="font-medium">{assigneeName || "Unassigned"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{formatDateTime(ticket.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Created By</p>
                <p className="font-medium">
                  {ticket.created_by_user?.full_name || "System"}
                </p>
              </div>
              {ticket.resolved_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                  <p className="font-medium">{formatDateTime(ticket.resolved_at)}</p>
                </div>
              )}
              {ticket.closed_at && (
                <div>
                  <p className="text-sm text-muted-foreground">Closed</p>
                  <p className="font-medium">{formatDateTime(ticket.closed_at)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <TicketStatusActions ticketId={ticket.id} currentStatus={ticket.status} />

          <TicketAssignment
            ticketId={ticket.id}
            currentAssignee={ticket.assigned_to}
            assigneeName={assigneeName}
          />

          <Link
            href={`/support/${ticket.id}/edit`}
            className="block w-full px-4 py-2 text-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Edit Ticket
          </Link>
        </div>
      </div>
    </div>
  );
}
