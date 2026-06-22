export function calculateConversionRate(won: number, total: number): number {
  if (total === 0) return 0;
  return won / total;
}

export function calculateAcceptanceRate(accepted: number, sentOrClosed: number): number {
  if (sentOrClosed === 0) return 0;
  return accepted / sentOrClosed;
}

export function calculateAverageValue(totalValue: number, count: number): number {
  if (count === 0) return 0;
  return totalValue / count;
}

export function groupByStatus<T extends Record<string, unknown>>(
  items: T[],
  statusKey: keyof T
): { status: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const s = String(item[statusKey] ?? "unknown");
    counts[s] = (counts[s] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);
}

export function groupByMonth<T extends Record<string, unknown>>(
  items: T[],
  dateKey: keyof T,
  valueKey: keyof T
): { month: string; year: number; value: number; count: number }[] {
  const monthMap: Record<string, { month: string; year: number; value: number; count: number }> = {};
  for (const item of items) {
    const rawDate = item[dateKey];
    if (!rawDate) continue;
    const d = new Date(String(rawDate));
    if (isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap[key] || {
      month: d.toLocaleString("en-ZA", { month: "short" }),
      year: d.getFullYear(),
      value: 0,
      count: 0,
    };
    entry.value += Number(item[valueKey] ?? 0);
    entry.count++;
    monthMap[key] = entry;
  }
  return Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v);
}

export function sumValues<T extends Record<string, unknown>>(items: T[], valueKey: keyof T): number {
  return items.reduce((sum, item) => sum + Number(item[valueKey] ?? 0), 0);
}

export function countOpenItems<T extends Record<string, unknown>>(
  items: T[],
  statusKey: keyof T,
  terminalStatuses: string[]
): number {
  const terminalSet = new Set(terminalStatuses);
  return items.filter((item) => !terminalSet.has(String(item[statusKey]))).length;
}
