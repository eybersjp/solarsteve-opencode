import { describe, it, expect } from "vitest";
import {
  createTaskSchema,
  updateTaskSchema,
} from "../validation";

const VALID_UUID = "00000000-0000-4000-8000-000000000001";
const VALID_UUID_2 = "00000000-0000-4000-8000-000000000002";

describe("createTaskSchema", () => {
  it("rejects empty title", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "",
      priority: "medium",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-UUID project_id", () => {
    const result = createTaskSchema.safeParse({
      project_id: "not-a-uuid",
      title: "Test task",
      priority: "medium",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid status", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "Test task",
      priority: "medium",
      status: "invalid_status",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid priority", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "Test task",
      priority: "urgent",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-UUID assigned_to", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "Test task",
      priority: "medium",
      assigned_to: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid task", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "Install inverter at site",
      priority: "high",
      description: "Customer site in Sandton",
      assigned_to: VALID_UUID_2,
      due_date: "2026-07-15",
      status: "todo",
    });
    expect(result.success).toBe(true);
  });

  it("accepts task with only required fields", () => {
    const result = createTaskSchema.safeParse({
      project_id: VALID_UUID,
      title: "Test task",
      priority: "medium",
    });
    expect(result.success).toBe(true);
  });

  it("accepts task with all valid statuses", () => {
    const validStatuses = ["todo", "in_progress", "waiting", "blocked", "done", "cancelled"];
    for (const status of validStatuses) {
      const result = createTaskSchema.safeParse({
        project_id: VALID_UUID,
        title: "Test",
        priority: "medium",
        status,
      });
      expect(result.success).toBe(true);
    }
  });

  it("accepts task with all valid priorities", () => {
    const validPriorities = ["low", "medium", "high", "critical"];
    for (const priority of validPriorities) {
      const result = createTaskSchema.safeParse({
        project_id: VALID_UUID,
        title: "Test",
        priority,
      });
      expect(result.success).toBe(true);
    }
  });
});

describe("updateTaskSchema", () => {
  it("accepts partial update", () => {
    const result = updateTaskSchema.safeParse({
      title: "Updated title",
    });
    expect(result.success).toBe(true);
  });

  it("accepts empty object (no updates)", () => {
    const result = updateTaskSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("rejects empty title when provided", () => {
    const result = updateTaskSchema.safeParse({
      title: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid checklist in update", () => {
    const result = updateTaskSchema.safeParse({
      checklist: [
        { id: "cl_1", text: "Step 1", completed: false },
      ],
    });
    expect(result.success).toBe(true);
  });
});
