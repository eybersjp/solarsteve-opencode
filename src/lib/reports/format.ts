const reportCurrencyFormatter = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatReportCurrency(value: number | null | undefined): string {
  if (value == null) return "R0.00";
  return reportCurrencyFormatter.format(value);
}

export function formatReportNumber(value: number | null | undefined): string {
  if (value == null) return "0";
  return value.toLocaleString("en-ZA");
}

export function formatReportPercent(value: number | null | undefined): string {
  if (value == null) return "0.0%";
  if (!isFinite(value)) return "0.0%";
  return `${(value * 100).toFixed(1)}%`;
}

export function safeDivide(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return numerator / denominator;
}

export function calculateRate(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return numerator / denominator;
}
