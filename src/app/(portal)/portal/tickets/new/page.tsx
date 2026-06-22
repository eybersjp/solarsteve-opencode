import { requirePortalCustomer } from "@/lib/auth/portal-context";
import { createClient } from "@/lib/supabase/server";
import { PortalTicketCreateForm } from "./portal-ticket-create-form";

export const metadata = {
  title: "New Support Ticket | Solar Steve",
};

export default async function NewPortalTicketPage() {
  const ctx = await requirePortalCustomer();
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("id, title")
    .eq("company_id", ctx.companyId)
    .eq("customer_id", ctx.customerId)
    .order("title", { ascending: true });

  return (
    <div className="max-w-2xl mx-auto">
      <PortalTicketCreateForm projects={(projects || []).map((p) => ({ id: p.id, title: p.title }))} />
    </div>
  );
}
