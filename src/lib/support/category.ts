import type { TicketCategory } from "@/types/database";
import { TICKET_CATEGORIES } from "@/lib/constants";

export const SUPPORT_TICKET_CATEGORIES = TICKET_CATEGORIES.map(c => c.value);

export const SUPPORT_TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = Object.fromEntries(
  TICKET_CATEGORIES.map(c => [c.value, c.label])
) as Record<TicketCategory, string>;

export function isSupportTicketCategory(value: unknown): value is TicketCategory {
  return SUPPORT_TICKET_CATEGORIES.includes(value as TicketCategory);
}
