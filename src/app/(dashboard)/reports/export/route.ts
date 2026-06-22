import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/context";
import { validateDateRange } from "@/lib/reports/date-range";
import { toCsv, csvFilename } from "@/lib/reports/csv";
import {
  getSalesPipelineReport,
  getQuoteConversionReport,
  getRevenueReport,
  getProjectPipelineReport,
  getSupportReport,
  getTaskReport,
  getDocumentReport,
} from "@/lib/data/reports";

export async function GET(request: NextRequest) {
  try {
    await requireUser();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");

    if (!type) {
      return NextResponse.json({ error: "Report type required" }, { status: 400 });
    }

    const rangeParam = searchParams.get("range") || "last_30_days";
    let range;
    try {
      range = validateDateRange({ preset: rangeParam as never });
    } catch {
      return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
    }

    let csv: string;
    let filename: string;

    switch (type) {
      case "sales_pipeline": {
        const report = await getSalesPipelineReport(range);
        const rows: Record<string, string>[] = report.byStatus.map((s) => ({
          Status: s.status,
          Count: String(s.count),
        }));
        rows.push({ Status: "Total", Count: String(report.totalLeads) });
        rows.push({ Status: "Conversion Rate", Count: `${(report.conversionRate * 100).toFixed(1)}%` });
        csv = toCsv(rows);
        filename = csvFilename("sales_pipeline");
        break;
      }
      case "quote_conversion": {
        const report = await getQuoteConversionReport(range);
        const rows: Record<string, string>[] = report.byStatus.map((s) => ({
          Status: s.status,
          Count: String(s.count),
          TotalValue: String(s.totalValue),
        }));
        rows.push({ Status: "Acceptance Rate", Count: `${(report.acceptanceRate * 100).toFixed(1)}%`, TotalValue: String(report.totalValue) });
        csv = toCsv(rows);
        filename = csvFilename("quote_conversion");
        break;
      }
      case "revenue": {
        const report = await getRevenueReport(range);
        const rows: Record<string, string>[] = report.byMonth.map((m) => ({
          Month: m.month,
          Year: String(m.year),
          Value: String(m.value),
          Count: String(m.count),
        }));
        rows.push({ Month: "Total", Year: "", Value: String(report.totalAcceptedValue), Count: "" });
        csv = toCsv(rows);
        filename = csvFilename("revenue");
        break;
      }
      case "project_pipeline": {
        const report = await getProjectPipelineReport(range);
        const rows: Record<string, string>[] = report.byStatus.map((s) => ({
          Status: s.status,
          Count: String(s.count),
        }));
        rows.push({ Status: "Total", Count: String(report.totalProjects) });
        csv = toCsv(rows);
        filename = csvFilename("project_pipeline");
        break;
      }
      case "task": {
        const report = await getTaskReport(range);
        const statusRows = report.byStatus.map((s) => ({
          Status: s.status,
          Count: String(s.count),
        }));
        statusRows.push({ Status: "Total", Count: String(report.totalTasks) });
        statusRows.push({ Status: "Open", Count: String(report.openTasks) });
        statusRows.push({ Status: "Overdue", Count: String(report.overdueTasks) });
        statusRows.push({ Status: "Completed", Count: String(report.completedTasks) });
        csv = toCsv(statusRows);
        filename = csvFilename("task_report");
        break;
      }
      case "document": {
        const report = await getDocumentReport(range);
        const rows: Record<string, string>[] = report.byEntityType.map((e) => ({
          EntityType: e.entityType,
          Count: String(e.count),
        }));
        rows.push({ EntityType: "Total", Count: String(report.totalDocuments) });
        rows.push({ EntityType: "Customer Visible", Count: String(report.customerVisibleCount) });
        csv = toCsv(rows);
        filename = csvFilename("document_report");
        break;
      }
      case "support": {
        const report = await getSupportReport(range);
        const rows: Record<string, string>[] = report.byStatus.map((s) => ({
          Status: s.status,
          Count: String(s.count),
        }));
        rows.push({ Status: "Total", Count: String(report.totalTickets) });
        csv = toCsv(rows);
        filename = csvFilename("support");
        break;
      }
      default:
        return NextResponse.json({ error: "Unknown report type" }, { status: 400 });
    }

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("Export error:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
