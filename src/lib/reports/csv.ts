export function escapeCsvCell(value: unknown): string {
  if (value == null) return "";
  const str = String(value);
  const needsQuoting = /[,"\n\r]/.test(str);
  if (needsQuoting) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const lines: string[] = [headers.map(escapeCsvCell).join(",")];

  for (const row of rows) {
    const values = headers.map((h) => escapeCsvCell(row[h]));
    lines.push(values.join(","));
  }

  return lines.join("\r\n");
}

export function rowsToCsv(rows: Record<string, unknown>[], columns?: string[]): string {
  if (rows.length === 0) return "";

  const headers = columns || Object.keys(rows[0]);
  const lines: string[] = [headers.map(escapeCsvCell).join(",")];

  for (const row of rows) {
    const values = headers.map((h) => escapeCsvCell(row[h]));
    lines.push(values.join(","));
  }

  return lines.join("\r\n");
}

export function csvFilename(name: string): string {
  const safe = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const date = new Date().toISOString().split("T")[0];
  return `${safe}_${date}.csv`;
}

export function createCsvFilename(reportName: string, range?: string): string {
  const safe = reportName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const date = new Date().toISOString().split("T")[0];
  const suffix = range ? `_${range}` : "";
  return `${safe}${suffix}_${date}.csv`;
}

export function csvResponse(csv: string, filename: string): Response {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
