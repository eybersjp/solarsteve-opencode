import { describe, it, expect } from "vitest";
import {
  calculateConversionRate,
  calculateAcceptanceRate,
  calculateAverageValue,
  groupByStatus,
  groupByMonth,
  sumValues,
  countOpenItems,
} from "./calculations";

describe("calculateConversionRate", () => {
  it("calculates correctly", () => {
    expect(calculateConversionRate(5, 10)).toBe(0.5);
  });

  it("returns 0 for no leads", () => {
    expect(calculateConversionRate(0, 0)).toBe(0);
  });

  it("returns 1 when all won", () => {
    expect(calculateConversionRate(10, 10)).toBe(1);
  });
});

describe("calculateAcceptanceRate", () => {
  it("calculates correctly", () => {
    expect(calculateAcceptanceRate(3, 4)).toBe(0.75);
  });

  it("returns 0 for no decided quotes", () => {
    expect(calculateAcceptanceRate(0, 0)).toBe(0);
  });
});

describe("calculateAverageValue", () => {
  it("calculates correctly", () => {
    expect(calculateAverageValue(100000, 5)).toBe(20000);
  });

  it("returns 0 for zero count", () => {
    expect(calculateAverageValue(100000, 0)).toBe(0);
  });
});

describe("groupByStatus", () => {
  it("groups items by status key", () => {
    const items = [{ status: "new" }, { status: "won" }, { status: "new" }];
    const result = groupByStatus(items, "status");
    expect(result).toEqual([
      { status: "new", count: 2 },
      { status: "won", count: 1 },
    ]);
  });

  it("returns empty array for empty input", () => {
    expect(groupByStatus([], "status")).toEqual([]);
  });
});

describe("groupByMonth", () => {
  it("groups items by month from date key", () => {
    const items = [
      { date: "2026-01-15", value: 1000 },
      { date: "2026-01-20", value: 2000 },
      { date: "2026-02-10", value: 1500 },
    ];
    const result = groupByMonth(items, "date", "value");
    expect(result).toHaveLength(2);
    expect(result[0].count).toBe(2);
    expect(result[0].value).toBe(3000);
    expect(result[1].count).toBe(1);
    expect(result[1].value).toBe(1500);
  });

  it("handles empty input", () => {
    expect(groupByMonth([], "date", "value")).toEqual([]);
  });
});

describe("sumValues", () => {
  it("sums values by key", () => {
    const items = [{ amount: 100 }, { amount: 200 }, { amount: 300 }];
    expect(sumValues(items, "amount")).toBe(600);
  });

  it("returns 0 for empty input", () => {
    expect(sumValues([], "amount")).toBe(0);
  });
});

describe("countOpenItems", () => {
  it("counts items not in terminal statuses", () => {
    const items = [
      { status: "in_progress" },
      { status: "done" },
      { status: "cancelled" },
      { status: "todo" },
    ];
    expect(countOpenItems(items, "status", ["done", "cancelled"])).toBe(2);
  });

  it("returns 0 when all are terminal", () => {
    const items = [{ status: "done" }, { status: "cancelled" }];
    expect(countOpenItems(items, "status", ["done", "cancelled"])).toBe(0);
  });

  it("handles empty input", () => {
    expect(countOpenItems([], "status", ["done", "cancelled"])).toBe(0);
  });
});
