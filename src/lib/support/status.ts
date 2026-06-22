import type { TicketStatus } from "@/types/database";
import { TICKET_STATUSES } from "@/lib/constants";

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  new: "New",
  assigned: "Assigned",
  in_progress: "In Progress",
  waiting_customer: "Waiting for Customer",
  waiting_parts: "Waiting for Parts",
  resolved: "Resolved",
  closed: "Closed",
};

export const TICKET_STATUS_COLORS: Record<TicketStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  assigned: "bg-purple-100 text-purple-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  waiting_customer: "bg-orange-100 text-orange-800",
  waiting_parts: "bg-amber-100 text-amber-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
  new: ["assigned", "in_progress"],
  assigned: ["in_progress"],
  in_progress: ["waiting_customer", "waiting_parts", "resolved"],
  waiting_customer: ["in_progress", "resolved"],
  waiting_parts: ["in_progress", "resolved"],
  resolved: ["closed", "in_progress"],
  closed: [],
};

export function canTransitionTicketStatus(
  from: TicketStatus,
  to: TicketStatus
): boolean {
  return allowedTransitions[from]?.includes(to) ?? false;
}

export function getValidNextStatuses(current: TicketStatus): TicketStatus[] {
  return allowedTransitions[current] ?? [];
}

export function getStatusLabel(status: TicketStatus): string {
  return TICKET_STATUS_LABELS[status] ?? status;
}

export function getStatusColor(status: TicketStatus): string {
  return TICKET_STATUS_COLORS[status] ?? "bg-gray-100 text-gray-800";
}

export function getAllStatuses(): { value: TicketStatus; label: string; color: string }[] {
  return TICKET_STATUSES;
}
