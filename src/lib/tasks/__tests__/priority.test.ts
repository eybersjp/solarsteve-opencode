import { describe, it, expect } from "vitest";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  isTaskPriority,
} from "../priority";

describe("TASK_PRIORITIES", () => {
  it("includes all four priorities", () => {
    expect(TASK_PRIORITIES).toContain("low");
    expect(TASK_PRIORITIES).toContain("medium");
    expect(TASK_PRIORITIES).toContain("high");
    expect(TASK_PRIORITIES).toContain("critical");
  });
});

describe("TASK_PRIORITY_LABELS", () => {
  it("has labels for all priorities", () => {
    for (const p of TASK_PRIORITIES) {
      expect(TASK_PRIORITY_LABELS[p]).toBeTruthy();
    }
  });

  it("has correct labels", () => {
    expect(TASK_PRIORITY_LABELS.low).toBe("Low");
    expect(TASK_PRIORITY_LABELS.medium).toBe("Medium");
    expect(TASK_PRIORITY_LABELS.high).toBe("High");
    expect(TASK_PRIORITY_LABELS.critical).toBe("Critical");
  });
});

describe("isTaskPriority", () => {
  it("returns true for valid priorities", () => {
    expect(isTaskPriority("low")).toBe(true);
    expect(isTaskPriority("medium")).toBe(true);
    expect(isTaskPriority("high")).toBe(true);
    expect(isTaskPriority("critical")).toBe(true);
  });

  it("returns false for invalid priorities", () => {
    expect(isTaskPriority("urgent")).toBe(false);
    expect(isTaskPriority("")).toBe(false);
    expect(isTaskPriority("invalid")).toBe(false);
  });
});
