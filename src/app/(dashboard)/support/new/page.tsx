import { getTicketFormOptions } from "@/lib/data/support";
import { PageHeader } from "@/components/shared/page-header";
import { TicketForm } from "./ticket-form";

export const metadata = {
  title: "New Support Ticket | Solar Steve",
};

export default async function NewSupportTicketPage() {
  const formOptions = await getTicketFormOptions();

  return (
    <div>
      <PageHeader title="New Support Ticket" description="Create a new support ticket" />
      <div className="max-w-3xl">
        <TicketForm formOptions={formOptions} />
      </div>
    </div>
  );
}
