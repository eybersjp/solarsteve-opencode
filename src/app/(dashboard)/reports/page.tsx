import { getReportsOverview } from "@/lib/data/reports";
import { type DateRangeInput } from "@/lib/reports/date-range";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/calculations";
import { formatNumber, formatPercentage } from "@/lib/formatters";
import { ReportDateFilter } from "./report-date-filter";
import { ExportButton } from "./export-button";
import { SalesPipelineChart } from "@/components/reports/sales-pipeline-chart";
import { RevenueTrendChart } from "@/components/reports/revenue-trend-chart";
import { ProjectStatusChart } from "@/components/reports/project-status-chart";
import { SupportStatusChart } from "@/components/reports/support-status-chart";
import { StatusBarChart } from "@/components/reports/status-bar-chart";
import { ListTodo, Paperclip } from "lucide-react";
import {
  BarChart3, TrendingUp, DollarSign, Users, FolderOpen, Headphones, FileText,
} from "lucide-react";

const VALID_RANGES = ["last_7_days", "last_30_days", "this_month", "last_month", "this_quarter", "this_year"];

function parseRange(searchParams: string | null): DateRangeInput | undefined {
  if (searchParams && VALID_RANGES.includes(searchParams)) {
    return { preset: searchParams as DateRangeInput["preset"] };
  }
  return undefined;
}

function StatusTable({ items }: { items: { status: string; count: number }[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 px-3 font-medium">Status</th>
            <th className="text-right py-2 px-3 font-medium">Count</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.status} className="border-b last:border-0">
              <td className="py-2 px-3 capitalize">{item.status.replace(/_/g, " ")}</td>
              <td className="py-2 px-3 text-right">{item.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface PageProps {
  searchParams: Promise<{ range?: string }>;
}

export default async function ReportsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const range = parseRange(params?.range || null);
  const data = await getReportsOverview(range);

  const sp = data.salesPipeline;
  const qc = data.quoteConversion;
  const rev = data.revenue;
  const srp = data.salesRepPerformance;
  const pp = data.projectPipeline;
  const support = data.support;
  const task = data.task;
  const doc = data.document;

  return (
    <div>
      <PageHeader title="Reports & Analytics" description="Business performance insights">
        <div className="flex items-center gap-2">
          <ReportDateFilter />
        </div>
      </PageHeader>

      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="sales">Sales</TabsTrigger>
          <TabsTrigger value="quotes">Quotes</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="reps">Sales Reps</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg"><Users className="h-5 w-5 text-blue-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Leads</p>
                    <p className="text-2xl font-bold">{formatNumber(sp.totalLeads)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Conversion Rate</p>
                    <p className="text-2xl font-bold">{formatPercentage(sp.conversionRate * 100)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 rounded-lg"><BarChart3 className="h-5 w-5 text-yellow-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Won</p>
                    <p className="text-2xl font-bold">{formatNumber(sp.wonCount)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 rounded-lg"><BarChart3 className="h-5 w-5 text-red-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lost</p>
                    <p className="text-2xl font-bold">{formatNumber(sp.lostCount)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <SalesPipelineChart data={sp.byStatus} />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Sales Pipeline Details</CardTitle>
              <ExportButton label="Export CSV" reportType="sales_pipeline" />
            </CardHeader>
            <CardContent>
              <StatusTable items={sp.byStatus} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quotes" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg"><FileText className="h-5 w-5 text-blue-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Quotes</p>
                    <p className="text-2xl font-bold">{formatNumber(qc.totalQuotes)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Acceptance Rate</p>
                    <p className="text-2xl font-bold">{formatPercentage(qc.acceptanceRate * 100)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 rounded-lg"><DollarSign className="h-5 w-5 text-yellow-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Value</p>
                    <p className="text-2xl font-bold">{formatCurrency(qc.averageValue)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg"><DollarSign className="h-5 w-5 text-purple-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold">{formatCurrency(qc.totalValue)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Quote Status Breakdown</CardTitle>
              <ExportButton label="Export CSV" reportType="quote_conversion" />
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium">Status</th>
                      <th className="text-right py-2 px-3 font-medium">Count</th>
                      <th className="text-right py-2 px-3 font-medium">Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {qc.byStatus.map((item) => (
                      <tr key={item.status} className="border-b last:border-0">
                        <td className="py-2 px-3 capitalize">{item.status.replace(/_/g, " ")}</td>
                        <td className="py-2 px-3 text-right">{item.count}</td>
                        <td className="py-2 px-3 text-right">{formatCurrency(item.totalValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <p className="text-3xl font-bold">{formatCurrency(rev.totalAcceptedValue)}</p>
                <p className="text-sm text-muted-foreground">Total Accepted Revenue</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-3xl font-bold">{formatCurrency(rev.averageAcceptedValue)}</p>
                <p className="text-sm text-muted-foreground">Average Deal Size</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                <p className="text-3xl font-bold">{formatCurrency(rev.pipelineValue)}</p>
                <p className="text-sm text-muted-foreground">Pipeline Value</p>
              </CardContent>
            </Card>
          </div>

          <RevenueTrendChart data={rev.byMonth} />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Revenue by Month</CardTitle>
              <ExportButton label="Export CSV" reportType="revenue" />
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium">Month</th>
                      <th className="text-right py-2 px-3 font-medium">Year</th>
                      <th className="text-right py-2 px-3 font-medium">Accepted Quotes</th>
                      <th className="text-right py-2 px-3 font-medium">Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rev.byMonth.map((item) => (
                      <tr key={`${item.month}-${item.year}`} className="border-b last:border-0">
                        <td className="py-2 px-3">{item.month}</td>
                        <td className="py-2 px-3 text-right">{item.year}</td>
                        <td className="py-2 px-3 text-right">{item.count}</td>
                        <td className="py-2 px-3 text-right">{formatCurrency(item.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reps" className="space-y-6">
          {srp.supported ? (
            srp.reps.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium">No sales rep data</p>
                  <p className="text-sm text-muted-foreground mt-1">No active sales reps found for this company.</p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader><CardTitle>Sales Rep Performance</CardTitle></CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 font-medium">Name</th>
                          <th className="text-right py-2 px-3 font-medium">Leads</th>
                          <th className="text-right py-2 px-3 font-medium">Won</th>
                          <th className="text-right py-2 px-3 font-medium">Quotes</th>
                          <th className="text-right py-2 px-3 font-medium">Accepted Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {srp.reps.map((rep) => (
                          <tr key={rep.userId} className="border-b last:border-0">
                            <td className="py-2 px-3 font-medium">{rep.fullName}</td>
                            <td className="py-2 px-3 text-right">{rep.leadCount}</td>
                            <td className="py-2 px-3 text-right">{rep.wonCount}</td>
                            <td className="py-2 px-3 text-right">{rep.quoteCount}</td>
                            <td className="py-2 px-3 text-right">{formatCurrency(rep.acceptedQuoteValue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">Sales Rep Tracking Not Available</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Your schema does not support sales rep performance tracking.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="projects" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <FolderOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-3xl font-bold">{formatNumber(pp.totalProjects)}</p>
                <p className="text-sm text-muted-foreground">Total Projects</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <p className="text-3xl font-bold">{formatNumber(pp.activeCount)}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
                <p className="text-3xl font-bold">{formatNumber(pp.completedCount)}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-red-600" />
                <p className="text-3xl font-bold">{formatNumber(pp.cancelledCount)}</p>
                <p className="text-sm text-muted-foreground">Cancelled</p>
              </CardContent>
            </Card>
          </div>

          <ProjectStatusChart data={pp.byStatus} />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Project Status Details</CardTitle>
              <ExportButton label="Export CSV" reportType="project_pipeline" />
            </CardHeader>
            <CardContent>
              <StatusTable items={pp.byStatus} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg"><ListTodo className="h-5 w-5 text-blue-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Tasks</p>
                    <p className="text-2xl font-bold">{formatNumber(task.totalTasks)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold">{formatNumber(task.completedTasks)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg"><BarChart3 className="h-5 w-5 text-orange-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Open</p>
                    <p className="text-2xl font-bold">{formatNumber(task.openTasks)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 rounded-lg"><BarChart3 className="h-5 w-5 text-red-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Overdue</p>
                    <p className="text-2xl font-bold">{formatNumber(task.overdueTasks)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <StatusBarChart data={task.byStatus} title="Tasks by Status" />

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Tasks by Priority</CardTitle>
              <ExportButton label="Export CSV" reportType="task" />
            </CardHeader>
            <CardContent>
              {task.byPriority.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data</p>
              ) : (
                <StatusTable items={task.byPriority.map((p) => ({ status: p.priority, count: p.count }))} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="support" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <Headphones className="h-8 w-8 mx-auto mb-2 text-red-600" />
                <p className="text-3xl font-bold">{formatNumber(support.totalTickets)}</p>
                <p className="text-sm text-muted-foreground">Total Tickets</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <p className="text-3xl font-bold">{formatNumber(support.openTickets)}</p>
                <p className="text-sm text-muted-foreground">Open</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <p className="text-3xl font-bold">{formatNumber(support.resolvedCount)}</p>
                <p className="text-sm text-muted-foreground">Resolved</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-3xl font-bold">
                  {support.averageResolutionHours != null
                    ? `${support.averageResolutionHours.toFixed(1)}h`
                    : "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SupportStatusChart data={support.byStatus} />
            <Card>
              <CardHeader><CardTitle>By Category</CardTitle></CardHeader>
              <CardContent>
                {support.byCategory.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data</p>
                ) : (
                  <StatusTable items={support.byCategory.map((c) => ({ status: c.category, count: c.count }))} />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>By Priority</CardTitle></CardHeader>
              <CardContent>
                {support.byPriority.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No data</p>
                ) : (
                  <StatusTable items={support.byPriority.map((p) => ({ status: p.priority, count: p.count }))} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Technician Performance</CardTitle>
                <ExportButton label="Export CSV" reportType="support" />
              </CardHeader>
              <CardContent>
                {support.technicianPerformance.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No technician data</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-3 font-medium">Technician</th>
                          <th className="text-right py-2 px-3 font-medium">Resolved</th>
                          <th className="text-right py-2 px-3 font-medium">Avg Hours</th>
                        </tr>
                      </thead>
                      <tbody>
                        {support.technicianPerformance.map((tech) => (
                          <tr key={tech.userId} className="border-b last:border-0">
                            <td className="py-2 px-3">{tech.fullName}</td>
                            <td className="py-2 px-3 text-right">{tech.resolvedCount}</td>
                            <td className="py-2 px-3 text-right">{tech.averageHours.toFixed(1)}h</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg"><Paperclip className="h-5 w-5 text-blue-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Documents</p>
                    <p className="text-2xl font-bold">{formatNumber(doc.totalDocuments)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="h-5 w-5 text-green-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Customer Visible</p>
                    <p className="text-2xl font-bold">{formatNumber(doc.customerVisibleCount)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-50 rounded-lg"><BarChart3 className="h-5 w-5 text-yellow-600" /></div>
                  <div>
                    <p className="text-sm text-muted-foreground">Storage Size</p>
                    <p className="text-2xl font-bold">
                      {doc.totalSizeBytes != null
                        ? `${(doc.totalSizeBytes / (1024 * 1024)).toFixed(1)} MB`
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Documents by Entity Type</CardTitle>
              <ExportButton label="Export CSV" reportType="document" />
            </CardHeader>
            <CardContent>
              {doc.byEntityType.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data</p>
              ) : (
                <StatusTable items={doc.byEntityType.map((e) => ({ status: e.entityType, count: e.count }))} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
