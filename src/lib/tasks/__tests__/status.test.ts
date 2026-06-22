import { describe, it, expect } from "vitest";
import {
  isValidTaskTransition,
  getNextValidTaskStatuses,
  isTaskTerminal,
  canTransitionTaskStatus,
  isTaskStatus,
  TASK_STATUSES,
  TERMINAL_TASK_STATUSES,
  TASK_STATUS_TRANSITIONS,
  TASK_STATUS_LABELS,
  TASK_STATUS_BADGE_VARIANTS,
} from "../status";

describe("TASK_STATUSES", () => {
  it("includes all six statuses", () => {
    expect(TASK_STATUSES).toContain("todo");
    expect(TASK_STATUSES).toContain("in_progress");
    expect(TASK_STATUSES).toContain("waiting");
    expect(TASK_STATUSES).toContain("blocked");
    expect(TASK_STATUSES).toContain("done");
    expect(TASK_STATUSES).toContain("cancelled");
  });
});

describe("TASK_STATUS_LABELS", () => {
  it("has labels for all statuses", () => {
    for (const s of TASK_STATUSES) {
      expect(TASK_STATUS_LABELS[s]).toBeTruthy();
    }
  });
});

describe("TASK_STATUS_BADGE_VARIANTS", () => {
  it("has badge variants for all statuses", () => {
    for (const s of TASK_STATUSES) {
      expect(TASK_STATUS_BADGE_VARIANTS[s]).toBeTruthy();
    }
  });
});

describe("isTaskStatus", () => {
  it("returns true for valid statuses", () => {
    expect(isTaskStatus("todo")).toBe(true);
    expect(isTaskStatus("cancelled")).toBe(true);
  });

  it("returns false for invalid statuses", () => {
    expect(isTaskStatus("invalid")).toBe(false);
    expect(isTaskStatus("")).toBe(false);
  });
});

describe("isValidTaskTransition", () => {
  it("allows todo → in_progress", () => {
    expect(isValidTaskTransition("todo", "in_progress")).toBe(true);
  });

  it("allows todo → waiting", () => {
    expect(isValidTaskTransition("todo", "waiting")).toBe(true);
  });

  it("allows todo → blocked", () => {
    expect(isValidTaskTransition("todo", "blocked")).toBe(true);
  });

  it("allows todo → cancelled", () => {
    expect(isValidTaskTransition("todo", "cancelled")).toBe(true);
  });

  it("allows in_progress → waiting", () => {
    expect(isValidTaskTransition("in_progress", "waiting")).toBe(true);
  });

  it("allows in_progress → blocked", () => {
    expect(isValidTaskTransition("in_progress", "blocked")).toBe(true);
  });

  it("allows in_progress → done", () => {
    expect(isValidTaskTransition("in_progress", "done")).toBe(true);
  });

  it("allows in_progress → cancelled", () => {
    expect(isValidTaskTransition("in_progress", "cancelled")).toBe(true);
  });

  it("allows waiting → in_progress", () => {
    expect(isValidTaskTransition("waiting", "in_progress")).toBe(true);
  });

  it("allows waiting → blocked", () => {
    expect(isValidTaskTransition("waiting", "blocked")).toBe(true);
  });

  it("allows waiting → cancelled", () => {
    expect(isValidTaskTransition("waiting", "cancelled")).toBe(true);
  });

  it("allows blocked → in_progress", () => {
    expect(isValidTaskTransition("blocked", "in_progress")).toBe(true);
  });

  it("allows blocked → waiting", () => {
    expect(isValidTaskTransition("blocked", "waiting")).toBe(true);
  });

  it("allows blocked → cancelled", () => {
    expect(isValidTaskTransition("blocked", "cancelled")).toBe(true);
  });

  it("allows done → in_progress", () => {
    expect(isValidTaskTransition("done", "in_progress")).toBe(true);
  });

  it("rejects todo → done (skip)", () => {
    expect(isValidTaskTransition("todo", "done")).toBe(false);
  });

  it("rejects done → todo", () => {
    expect(isValidTaskTransition("done", "todo")).toBe(false);
  });

  it("rejects same status transition", () => {
    expect(isValidTaskTransition("todo", "todo")).toBe(false);
    expect(isValidTaskTransition("done", "done")).toBe(false);
    expect(isValidTaskTransition("cancelled", "cancelled")).toBe(false);
  });

  it("rejects backward transition in_progress → todo", () => {
    expect(isValidTaskTransition("in_progress", "todo")).toBe(false);
  });

  it("rejects waiting → done", () => {
    expect(isValidTaskTransition("waiting", "done")).toBe(false);
  });

  it("rejects blocked → done", () => {
    expect(isValidTaskTransition("blocked", "done")).toBe(false);
  });

  it("rejects cancelled transitions (terminal)", () => {
    expect(isValidTaskTransition("cancelled", "in_progress")).toBe(false);
    expect(isValidTaskTransition("cancelled", "todo")).toBe(false);
    expect(isValidTaskTransition("cancelled", "done")).toBe(false);
  });
});

describe("getNextValidTaskStatuses", () => {
  it("returns in_progress, waiting, blocked, cancelled for todo", () => {
    const next = getNextValidTaskStatuses("todo");
    expect(next).toContain("in_progress");
    expect(next).toContain("waiting");
    expect(next).toContain("blocked");
    expect(next).toContain("cancelled");
    expect(next).not.toContain("done");
  });

  it("returns waiting, blocked, done, cancelled for in_progress", () => {
    const next = getNextValidTaskStatuses("in_progress");
    expect(next).toContain("waiting");
    expect(next).toContain("blocked");
    expect(next).toContain("done");
    expect(next).toContain("cancelled");
  });

  it("returns in_progress for done (reopen)", () => {
    const next = getNextValidTaskStatuses("done");
    expect(next).toEqual(["in_progress"]);
  });

  it("returns empty array for cancelled (terminal)", () => {
    const next = getNextValidTaskStatuses("cancelled");
    expect(next).toEqual([]);
  });
});

describe("isTaskTerminal", () => {
  it("cancelled is terminal", () => {
    expect(TERMINAL_TASK_STATUSES).toContain("cancelled");
    expect(isTaskTerminal("cancelled")).toBe(true);
  });

  it("other statuses are not terminal", () => {
    expect(isTaskTerminal("todo")).toBe(false);
    expect(isTaskTerminal("in_progress")).toBe(false);
    expect(isTaskTerminal("waiting")).toBe(false);
    expect(isTaskTerminal("blocked")).toBe(false);
    expect(isTaskTerminal("done")).toBe(false);
  });
});

describe("canTransitionTaskStatus", () => {
  it("returns false for same status", () => {
    expect(canTransitionTaskStatus("todo", "todo")).toBe(false);
  });

  it("returns true for valid transition", () => {
    expect(canTransitionTaskStatus("todo", "in_progress")).toBe(true);
  });

  it("returns false for invalid transition", () => {
    expect(canTransitionTaskStatus("todo", "done")).toBe(false);
  });

  it("returns false from cancelled (terminal)", () => {
    expect(canTransitionTaskStatus("cancelled", "in_progress")).toBe(false);
  });
});

describe("TASK_STATUS_TRANSITIONS", () => {
  it("contains all task statuses", () => {
    const statuses = Object.keys(TASK_STATUS_TRANSITIONS);
    expect(statuses).toContain("todo");
    expect(statuses).toContain("in_progress");
    expect(statuses).toContain("waiting");
    expect(statuses).toContain("blocked");
    expect(statuses).toContain("done");
    expect(statuses).toContain("cancelled");
  });

  it("cancelled has empty transitions", () => {
    expect(TASK_STATUS_TRANSITIONS.cancelled).toEqual([]);
  });
});
