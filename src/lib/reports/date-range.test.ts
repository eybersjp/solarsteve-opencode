import { describe, it, expect } from "vitest";
import { getDateRange, getDateRangeISO, validateDateRange, getReportDateRangeLabel, isReportDateRangeKey, resolveReportDateRange } from "./date-range";

describe("getDateRange", () => {
  it("returns correct start date for last_7_days", () => {
    const range = getDateRange({ preset: "last_7_days" });
    const diff = range.end.getTime() - range.start.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    expect(days).toBeGreaterThanOrEqual(6);
    expect(days).toBeLessThanOrEqual(8);
  });

  it("returns correct start date for last_30_days", () => {
    const range = getDateRange({ preset: "last_30_days" });
    const diff = range.end.getTime() - range.start.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    expect(days).toBeGreaterThanOrEqual(29);
    expect(days).toBeLessThanOrEqual(31);
  });

  it("returns start as first of month for this_month", () => {
    const range = getDateRange({ preset: "this_month" });
    const now = new Date();
    expect(range.start.getDate()).toBe(1);
    expect(range.start.getMonth()).toBe(now.getMonth());
    expect(range.start.getFullYear()).toBe(now.getFullYear());
  });

  it("handles custom date range", () => {
    const range = getDateRange({
      preset: "custom",
      start: "2026-01-01",
      end: "2026-01-31",
    });
    expect(range.start.toISOString().startsWith("2026-01-01")).toBe(true);
    expect(range.end.toISOString().startsWith("2026-01-31")).toBe(true);
  });

  it("defaults to last_30_days for unknown preset", () => {
    const range = getDateRange({ preset: "unknown" as never });
    const diff = range.end.getTime() - range.start.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    expect(days).toBeGreaterThanOrEqual(29);
  });
});

describe("getDateRangeISO", () => {
  it("returns ISO strings", () => {
    const iso = getDateRangeISO({ preset: "last_7_days" });
    expect(iso.start).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(iso.end).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});

describe("validateDateRange", () => {
  it("accepts valid preset", () => {
    const result = validateDateRange({ preset: "last_30_days" });
    expect(result.preset).toBe("last_30_days");
  });

  it("rejects custom without dates", () => {
    expect(() => validateDateRange({ preset: "custom" })).toThrow();
  });

  it("rejects invalid start date", () => {
    expect(() =>
      validateDateRange({ preset: "custom", start: "not-a-date", end: "2026-01-31" })
    ).toThrow("Invalid start date");
  });

  it("rejects start after end", () => {
    expect(() =>
      validateDateRange({ preset: "custom", start: "2026-06-01", end: "2026-01-01" })
    ).toThrow("Start date must be before end date");
  });

  it("accepts valid custom range", () => {
    const result = validateDateRange({
      preset: "custom",
      start: "2026-01-01",
      end: "2026-01-31",
    });
    expect(result.preset).toBe("custom");
  });
});

describe("getReportDateRangeLabel", () => {
  it("returns preset label", () => {
    expect(getReportDateRangeLabel({ preset: "last_7_days" })).toBe("Last 7 Days");
  });

  it("returns custom label with dates", () => {
    const label = getReportDateRangeLabel({ preset: "custom", start: "2026-01-01", end: "2026-01-31" });
    expect(label).toContain("2026");
  });
});

describe("isReportDateRangeKey", () => {
  it("returns true for valid preset", () => {
    expect(isReportDateRangeKey("last_7_days")).toBe(true);
  });

  it("returns false for invalid preset", () => {
    expect(isReportDateRangeKey("invalid")).toBe(false);
  });
});

describe("resolveReportDateRange", () => {
  it("resolves a date range from input", () => {
    const range = resolveReportDateRange({ preset: "last_7_days" });
    expect(range.start).toBeInstanceOf(Date);
    expect(range.end).toBeInstanceOf(Date);
  });
});
