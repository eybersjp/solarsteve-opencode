import { z } from "zod";

export type PresetRange =
  | "last_7_days"
  | "last_30_days"
  | "this_month"
  | "last_month"
  | "this_quarter"
  | "this_year"
  | "custom";

export interface DateRange {
  start: Date;
  end: Date;
}

export interface DateRangeInput {
  preset: PresetRange;
  start?: string;
  end?: string;
}

export const REPORT_DATE_RANGES: { value: PresetRange; label: string }[] = [
  { value: "last_7_days", label: "Last 7 Days" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "this_quarter", label: "This Quarter" },
  { value: "this_year", label: "This Year" },
  { value: "custom", label: "Custom Range" },
];

export const REPORT_DATE_RANGE_LABELS: Record<string, string> = {
  last_7_days: "Last 7 Days",
  last_30_days: "Last 30 Days",
  this_month: "This Month",
  last_month: "Last Month",
  this_quarter: "This Quarter",
  this_year: "This Year",
  custom: "Custom Range",
};

export function getReportDateRangeLabel(input: DateRangeInput): string {
  if (input.preset === "custom") {
    const start = input.start ? new Date(input.start).toLocaleDateString("en-ZA") : "?";
    const end = input.end ? new Date(input.end).toLocaleDateString("en-ZA") : "?";
    return `${start} – ${end}`;
  }
  return REPORT_DATE_RANGE_LABELS[input.preset] || "Unknown Range";
}

export function isReportDateRangeKey(value: unknown): value is PresetRange {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(REPORT_DATE_RANGE_LABELS, value);
}

export function getDateRange(input: DateRangeInput, now?: Date): DateRange {
  const ref = now || new Date();
  switch (input.preset) {
    case "last_7_days":
      return getLast7Days(ref);
    case "last_30_days":
      return getLast30Days(ref);
    case "this_month":
      return getThisMonth(ref);
    case "last_month":
      return getLastMonth(ref);
    case "this_quarter":
      return getThisQuarter(ref);
    case "this_year":
      return getThisYear(ref);
    case "custom": {
      const start = input.start ? new Date(input.start) : getLast30Days(ref).start;
      const end = input.end ? new Date(input.end) : ref;
      return { start, end };
    }
    default:
      return getLast30Days(ref);
  }
}

export function resolveReportDateRange(input: DateRangeInput, now?: Date): DateRange {
  return getDateRange(input, now);
}

export function getDateRangeISO(input: DateRangeInput, now?: Date): { start: string; end: string } {
  const { start, end } = getDateRange(input, now);
  return { start: start.toISOString(), end: end.toISOString() };
}

function getLast7Days(now: Date): DateRange {
  const end = now;
  const start = new Date(now);
  start.setDate(start.getDate() - 7);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}

function getLast30Days(now: Date): DateRange {
  const end = now;
  const start = new Date(now);
  start.setDate(start.getDate() - 30);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}

function getThisMonth(now: Date): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

function getLastMonth(now: Date): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  return { start, end };
}

function getThisQuarter(now: Date): DateRange {
  const quarter = Math.floor(now.getMonth() / 3);
  const start = new Date(now.getFullYear(), quarter * 3, 1);
  const end = new Date(now.getFullYear(), (quarter + 1) * 3, 0, 23, 59, 59, 999);
  return { start, end };
}

function getThisYear(now: Date): DateRange {
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
  return { start, end };
}

export const dateRangeSchema = z.object({
  preset: z.enum([
    "last_7_days",
    "last_30_days",
    "this_month",
    "last_month",
    "this_quarter",
    "this_year",
    "custom",
  ]),
  start: z.string().optional(),
  end: z.string().optional(),
});

export const reportDateRangeSchema = dateRangeSchema;

export function validateDateRange(input: unknown): DateRangeInput {
  const parsed = dateRangeSchema.parse(input);
  if (parsed.preset === "custom") {
    if (!parsed.start || !parsed.end) {
      throw new Error("Custom date range requires start and end dates");
    }
    const startDate = new Date(parsed.start);
    const endDate = new Date(parsed.end);
    if (isNaN(startDate.getTime())) {
      throw new Error("Invalid start date");
    }
    if (isNaN(endDate.getTime())) {
      throw new Error("Invalid end date");
    }
    if (startDate > endDate) {
      throw new Error("Start date must be before end date");
    }
  }
  return parsed as DateRangeInput;
}
