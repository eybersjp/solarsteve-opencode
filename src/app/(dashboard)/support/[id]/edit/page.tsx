import { getTicketById } from "@/lib/data/support";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { TicketForm } from "@/app/(dashboard)/support/new/ticket-form";
import { getTicketFormOptions } from "@/lib/data/support";

export const metadata = {
  title: "Edit Support Ticket | Solar Steve",
};

export default async function EditSupportTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = await getTicketById(id);

  if (!ticket) {
    notFound();
  }

  const formOptions = await getTicketFormOptions();

  return (
    <div>
      <PageHeader title={`Edit ${ticket.ticket_number}`} description="Update ticket details" />
      <div className="max-w-3xl">
        <TicketForm
          formOptions={formOptions}
          mode="edit"
          initialData={{
            id: ticket.id,
            subject: ticket.subject || "",
            description: ticket.description,
            issue_category: ticket.issue_category,
            priority: ticket.priority,
            customer_id: ticket.customer_id || undefined,
            project_id: ticket.project_id || undefined,
          }}
        />
      </div>
    </div>
  );
}
