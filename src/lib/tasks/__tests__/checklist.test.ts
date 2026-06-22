import { describe, it, expect, beforeEach } from "vitest";
import {
  addChecklistItem,
  removeChecklistItem,
  toggleChecklistItem,
  calculateChecklistProgress,
  validateChecklistItemText,
  resetChecklistIdCounter,
  createChecklistItem,
  validateChecklistItems,
  updateChecklistItemText,
} from "../checklist";
import type { ChecklistItem } from "@/types/database";

beforeEach(() => {
  resetChecklistIdCounter();
});

describe("validateChecklistItemText", () => {
  it("accepts non-empty text", () => {
    expect(validateChecklistItemText("Install inverter")).toBe(true);
  });

  it("rejects empty string", () => {
    expect(validateChecklistItemText("")).toBe(false);
  });

  it("rejects whitespace-only string", () => {
    expect(validateChecklistItemText("   ")).toBe(false);
  });
});

describe("createChecklistItem", () => {
  it("creates a checklist item with correct structure", () => {
    const item = createChecklistItem("Mount panels");
    expect(item.text).toBe("Mount panels");
    expect(item.completed).toBe(false);
    expect(item.id).toBeTruthy();
    expect(item.completed_at).toBeNull();
    expect(item.completed_by).toBeNull();
  });

  it("rejects blank text", () => {
    expect(() => createChecklistItem("")).toThrow("Checklist item text cannot be empty");
  });

  it("trims whitespace", () => {
    const item = createChecklistItem("  Test  ");
    expect(item.text).toBe("Test");
  });
});

describe("validateChecklistItems", () => {
  it("accepts valid checklist array", () => {
    const items = validateChecklistItems([
      { id: "1", text: "Item 1", completed: false },
    ]);
    expect(items).toHaveLength(1);
  });

  it("rejects non-array", () => {
    expect(() => validateChecklistItems(null)).toThrow("Checklist must be an array");
  });

  it("rejects item without id", () => {
    expect(() => validateChecklistItems([
      { text: "Item", completed: false },
    ])).toThrow("Each checklist item must have a valid id");
  });

  it("rejects item without text", () => {
    expect(() => validateChecklistItems([
      { id: "1", text: "", completed: false },
    ])).toThrow("Each checklist item must have non-empty text");
  });

  it("rejects item without boolean completed", () => {
    expect(() => validateChecklistItems([
      { id: "1", text: "Item", completed: "yes" },
    ])).toThrow("Each checklist item must have a completed boolean");
  });
});

describe("addChecklistItem", () => {
  it("adds item to empty list", () => {
    const result = addChecklistItem([], "Mount panels");
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe("Mount panels");
    expect(result[0].completed).toBe(false);
    expect(result[0].id).toBeTruthy();
  });

  it("adds item to existing list", () => {
    const existing: ChecklistItem[] = [
      { id: "1", text: "Task 1", completed: false },
    ];
    const result = addChecklistItem(existing, "Task 2");
    expect(result).toHaveLength(2);
    expect(result[1].text).toBe("Task 2");
  });

  it("trims whitespace from text", () => {
    const result = addChecklistItem([], "  Trim this  ");
    expect(result[0].text).toBe("Trim this");
  });

  it("throws on empty text", () => {
    expect(() => addChecklistItem([], "")).toThrow(
      "Checklist item text cannot be empty"
    );
  });

  it("generates unique IDs for sequential adds", () => {
    const r1 = addChecklistItem([], "Item 1");
    const r2 = addChecklistItem(r1, "Item 2");
    expect(r2[0].id).not.toBe(r2[1].id);
  });
});

describe("updateChecklistItemText", () => {
  it("updates text of existing item", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Old text", completed: false },
    ];
    const result = updateChecklistItemText(items, "1", "New text");
    expect(result[0].text).toBe("New text");
  });

  it("preserves other items", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: false },
      { id: "2", text: "Item 2", completed: true },
    ];
    const result = updateChecklistItemText(items, "1", "Updated");
    expect(result[1].text).toBe("Item 2");
  });

  it("rejects blank text", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item", completed: false },
    ];
    expect(() => updateChecklistItemText(items, "1", "")).toThrow(
      "Checklist item text cannot be empty"
    );
  });
});

describe("removeChecklistItem", () => {
  it("removes item by id", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: false },
      { id: "2", text: "Item 2", completed: true },
    ];
    const result = removeChecklistItem(items, "1");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });

  it("returns same list for non-existent id", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: false },
    ];
    const result = removeChecklistItem(items, "nonexistent");
    expect(result).toHaveLength(1);
  });
});

describe("toggleChecklistItem", () => {
  it("toggles completed from false to true with timestamps", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: false },
    ];
    const result = toggleChecklistItem(items, "1", "user-1");
    expect(result[0].completed).toBe(true);
    expect(result[0].completed_at).toBeTruthy();
    expect(result[0].completed_by).toBe("user-1");
  });

  it("toggles completed from true to false clearing timestamps", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: true, completed_at: "2026-01-01", completed_by: "user-1" },
    ];
    const result = toggleChecklistItem(items, "1", "user-1");
    expect(result[0].completed).toBe(false);
    expect(result[0].completed_at).toBeNull();
    expect(result[0].completed_by).toBeNull();
  });

  it("does not modify other items", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "Item 1", completed: false },
      { id: "2", text: "Item 2", completed: true },
    ];
    const result = toggleChecklistItem(items, "1", "user-1");
    expect(result[1].completed).toBe(true);
  });
});

describe("calculateChecklistProgress", () => {
  it("returns 0 progress for empty list", () => {
    const progress = calculateChecklistProgress([]);
    expect(progress.completed).toBe(0);
    expect(progress.total).toBe(0);
    expect(progress.percent).toBe(0);
  });

  it("returns 0% when nothing completed", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "A", completed: false },
      { id: "2", text: "B", completed: false },
    ];
    const progress = calculateChecklistProgress(items);
    expect(progress.completed).toBe(0);
    expect(progress.total).toBe(2);
    expect(progress.percent).toBe(0);
  });

  it("returns 50% when half completed", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "A", completed: true },
      { id: "2", text: "B", completed: false },
    ];
    const progress = calculateChecklistProgress(items);
    expect(progress.completed).toBe(1);
    expect(progress.total).toBe(2);
    expect(progress.percent).toBe(50);
  });

  it("returns 100% when all completed", () => {
    const items: ChecklistItem[] = [
      { id: "1", text: "A", completed: true },
      { id: "2", text: "B", completed: true },
    ];
    const progress = calculateChecklistProgress(items);
    expect(progress.completed).toBe(2);
    expect(progress.total).toBe(2);
    expect(progress.percent).toBe(100);
  });

  it("never returns NaN for percent", () => {
    const progress = calculateChecklistProgress([]);
    expect(isNaN(progress.percent)).toBe(false);
    expect(progress.percent).toBe(0);
  });
});
