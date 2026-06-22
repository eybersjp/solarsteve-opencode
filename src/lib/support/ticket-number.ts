import { createClient } from "@/lib/supabase/server";

export function formatTicketNumber(year: number, sequence: number): string {
  return `T-${year}-${String(sequence).padStart(5, "0")}`;
}

export async function generateTicketNumber(companyId: string): Promise<string> {
  const supabase = await createClient();
  const year = new Date().getFullYear();

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: existing } = await supabase
      .from("ticket_number_sequences")
      .select("last_sequence")
      .eq("company_id", companyId)
      .eq("year", year)
      .single();

    if (existing) {
      const nextSeq = existing.last_sequence + 1;
      const { error: updateError } = await supabase
        .from("ticket_number_sequences")
        .update({ last_sequence: nextSeq, updated_at: new Date().toISOString() })
        .eq("company_id", companyId)
        .eq("year", year);

      if (!updateError) {
        return formatTicketNumber(year, nextSeq);
      }
    } else {
      const { error: insertError } = await supabase
        .from("ticket_number_sequences")
        .insert({ company_id: companyId, year, last_sequence: 1 });

      if (!insertError) {
        return formatTicketNumber(year, 1);
      }
    }
  }

  const fallbackSeq = Math.floor(Math.random() * 90000) + 10000;
  return formatTicketNumber(year, fallbackSeq);
}
