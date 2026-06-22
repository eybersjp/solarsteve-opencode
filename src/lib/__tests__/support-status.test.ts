import { describe, it, expect } from "vitest";
import { canTransitionTicketStatus, getValidNextStatuses, getStatusLabel, getStatusColor } from "@/lib/support/status";
import { formatTicketNumber } from "@/lib/support/ticket-number";
import {
  createTicketSchema,
  updateTicketSchema,
  assignTicketSchema,
  updateTicketStatusSchema,
  addReplySchema,
  createPortalTicketSchema,
  addPortalReplySchema,
} from "@/lib/support/validation";

describe("Ticket status workflow", () => {
  it("allows new → assigned", () => {
    expect(canTransitionTicketStatus("new", "assigned")).toBe(true);
  });

  it("allows new → in_progress", () => {
    expect(canTransitionTicketStatus("new", "in_progress")).toBe(true);
  });

  it("allows assigned → in_progress", () => {
    expect(canTransitionTicketStatus("assigned", "in_progress")).toBe(true);
  });

  it("allows in_progress → waiting_customer", () => {
    expect(canTransitionTicketStatus("in_progress", "waiting_customer")).toBe(true);
  });

  it("allows in_progress → waiting_parts", () => {
    expect(canTransitionTicketStatus("in_progress", "waiting_parts")).toBe(true);
  });

  it("allows waiting_customer → in_progress", () => {
    expect(canTransitionTicketStatus("waiting_customer", "in_progress")).toBe(true);
  });

  it("allows waiting_parts → in_progress", () => {
    expect(canTransitionTicketStatus("waiting_parts", "in_progress")).toBe(true);
  });

  it("allows in_progress → resolved", () => {
    expect(canTransitionTicketStatus("in_progress", "resolved")).toBe(true);
  });

  it("allows waiting_customer → resolved", () => {
    expect(canTransitionTicketStatus("waiting_customer", "resolved")).toBe(true);
  });

  it("allows waiting_parts → resolved", () => {
    expect(canTransitionTicketStatus("waiting_parts", "resolved")).toBe(true);
  });

  it("allows resolved → closed", () => {
    expect(canTransitionTicketStatus("resolved", "closed")).toBe(true);
  });

  it("allows resolved → in_progress (reopen)", () => {
    expect(canTransitionTicketStatus("resolved", "in_progress")).toBe(true);
  });

  it("rejects closed transitions (terminal)", () => {
    expect(canTransitionTicketStatus("closed", "in_progress")).toBe(false);
    expect(canTransitionTicketStatus("closed", "new")).toBe(false);
    expect(canTransitionTicketStatus("closed", "resolved")).toBe(false);
  });

  it("rejects invalid skip transitions", () => {
    expect(canTransitionTicketStatus("new", "resolved")).toBe(false);
    expect(canTransitionTicketStatus("new", "closed")).toBe(false);
    expect(canTransitionTicketStatus("assigned", "resolved")).toBe(false);
    expect(canTransitionTicketStatus("assigned", "closed")).toBe(false);
    expect(canTransitionTicketStatus("in_progress", "closed")).toBe(false);
  });

  it("returns valid next statuses", () => {
    const next = getValidNextStatuses("new");
    expect(next).toContain("assigned");
    expect(next).toContain("in_progress");
    expect(next).not.toContain("resolved");
    expect(next).not.toContain("closed");
  });

  it("returns empty for closed", () => {
    expect(getValidNextStatuses("closed")).toEqual([]);
  });
});

describe("Ticket status labels", () => {
  it("returns correct label for each status", () => {
    expect(getStatusLabel("new")).toBe("New");
    expect(getStatusLabel("assigned")).toBe("Assigned");
    expect(getStatusLabel("in_progress")).toBe("In Progress");
    expect(getStatusLabel("resolved")).toBe("Resolved");
    expect(getStatusLabel("closed")).toBe("Closed");
  });

  it("returns status value as fallback for unknown status", () => {
    expect(getStatusLabel("unknown" as "new")).toBe("unknown");
  });
});

describe("Ticket status colors", () => {
  it("returns a color for each status", () => {
    expect(getStatusColor("new")).toContain("bg-");
    expect(getStatusColor("assigned")).toContain("bg-");
    expect(getStatusColor("in_progress")).toContain("bg-");
    expect(getStatusColor("closed")).toContain("bg-");
  });
});

describe("Ticket number formatting", () => {
  it("formats ticket number correctly", () => {
    const result = formatTicketNumber(2026, 1);
    expect(result).toBe("T-2026-00001");
  });

  it("includes year in format", () => {
    const result = formatTicketNumber(2026, 42);
    expect(result).toContain("2026");
  });

  it("pads sequence to 5 digits", () => {
    const result = formatTicketNumber(2026, 100);
    expect(result).toBe("T-2026-00100");
  });

  it("handles large sequence numbers", () => {
    const result = formatTicketNumber(2026, 99999);
    expect(result).toBe("T-2026-99999");
  });
});

describe("Ticket validation schema", () => {
  it("rejects empty subject in create ticket", () => {
    const result = createTicketSchema.safeParse({
      subject: "",
      description: "Issue details",
      issue_category: "inverter_fault",
      priority: "medium",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("subject"))).toBe(true);
    }
  });

  it("rejects empty description in create ticket", () => {
    const result = createTicketSchema.safeParse({
      subject: "Inverter issue",
      description: "",
      issue_category: "inverter_fault",
      priority: "medium",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("description"))).toBe(true);
    }
  });

  it("rejects invalid priority", () => {
    const result = createTicketSchema.safeParse({
      subject: "Inverter issue",
      description: "Issue details",
      issue_category: "inverter_fault",
      priority: "urgent",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid create ticket", () => {
    const result = createTicketSchema.safeParse({
      subject: "Inverter fault",
      description: "Inverter showing error code E05",
      issue_category: "inverter_fault",
      priority: "high",
    });
    expect(result.success).toBe(true);
  });

  it("accepts create ticket with customer and project", () => {
    const result = createTicketSchema.safeParse({
      subject: "Battery issue",
      description: "Battery not charging",
      issue_category: "battery_fault",
      priority: "critical",
      customer_id: "11111111-1111-4111-8111-111111111111",
      project_id: "22222222-2222-4222-8222-222222222222",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid visibility in reply", () => {
    const result = addReplySchema.safeParse({
      body: "A reply",
      visibility: "public",
      ticket_id: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid internal reply", () => {
    const result = addReplySchema.safeParse({
      body: "Internal note about the issue",
      visibility: "internal",
      ticket_id: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid customer reply", () => {
    const result = addReplySchema.safeParse({
      body: "Customer visible reply",
      visibility: "customer",
      ticket_id: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty reply body", () => {
    const result = addReplySchema.safeParse({
      body: "",
      visibility: "customer",
      ticket_id: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid issue_category", () => {
    const result = createTicketSchema.safeParse({
      subject: "Test",
      description: "Test",
      issue_category: "fake_category",
      priority: "medium",
    });
    expect(result.success).toBe(false);
  });

  it("validates update ticket schema", () => {
    const result = updateTicketSchema.safeParse({
      subject: "Updated subject",
      priority: "low",
    });
    expect(result.success).toBe(true);
  });

  it("validates assign ticket schema", () => {
    const result = assignTicketSchema.safeParse({
      assigned_to: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(true);
  });

  it("rejects assign ticket without uuid", () => {
    const result = assignTicketSchema.safeParse({
      assigned_to: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("validates update status schema", () => {
    const result = updateTicketStatusSchema.safeParse({
      status: "resolved",
      resolution: "Fixed the inverter",
    });
    expect(result.success).toBe(true);
  });

  it("validates portal ticket schema", () => {
    const result = createPortalTicketSchema.safeParse({
      subject: "Portal issue",
      description: "Issue from portal",
      issue_category: "monitoring",
    });
    expect(result.success).toBe(true);
  });

  it("validates portal reply schema", () => {
    const result = addPortalReplySchema.safeParse({
      body: "Customer reply",
      ticket_id: "11111111-1111-4111-8111-111111111111",
    });
    expect(result.success).toBe(true);
  });
});
