import { z } from "zod";

const ticketCategoryEnum = z.enum([
  "inverter_fault", "battery_fault", "solar_production", "monitoring",
  "breaker_tripping", "no_backup", "low_savings", "communication",
  "customer_training", "other",
]);

const ticketPriorityEnum = z.enum(["low", "medium", "high", "critical"]);

const ticketStatusEnum = z.enum([
  "new", "assigned", "in_progress", "waiting_customer",
  "waiting_parts", "resolved", "closed",
]);

const visibilityEnum = z.enum(["internal", "customer"]);

export const createTicketSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  description: z.string().min(1, "Description is required"),
  customer_id: z.string().uuid().optional().or(z.literal("")),
  project_id: z.string().uuid().optional().or(z.literal("")),
  issue_category: ticketCategoryEnum,
  priority: ticketPriorityEnum,
});

export const updateTicketSchema = z.object({
  subject: z.string().min(1, "Subject is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  issue_category: ticketCategoryEnum.optional(),
  priority: ticketPriorityEnum.optional(),
});

export const assignTicketSchema = z.object({
  assigned_to: z.string().uuid("Assignee is required"),
});

export const updateTicketStatusSchema = z.object({
  status: ticketStatusEnum,
  resolution: z.string().optional(),
});

export const addReplySchema = z.object({
  body: z.string().min(1, "Reply body is required"),
  visibility: visibilityEnum,
  ticket_id: z.string().uuid(),
});

export const addPortalReplySchema = z.object({
  body: z.string().min(1, "Reply body is required"),
  ticket_id: z.string().uuid(),
});

export const createPortalTicketSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  description: z.string().min(1, "Description is required"),
  issue_category: ticketCategoryEnum,
  priority: ticketPriorityEnum.default("medium"),
  project_id: z.string().uuid().optional().or(z.literal("")),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type AssignTicketInput = z.infer<typeof assignTicketSchema>;
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;
export type AddReplyInput = z.infer<typeof addReplySchema>;
export type AddPortalReplyInput = z.infer<typeof addPortalReplySchema>;
export type CreatePortalTicketInput = z.infer<typeof createPortalTicketSchema>;
