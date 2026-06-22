import { getDashboardData } from "@/lib/data/dashboard";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/calculations";
import {
  Users, FolderOpen, DollarSign, Headphones, CheckCircle, FileText, ListTodo,
  AlertTriangle, Clock,
} from "lucide-react";
import Link from "next/link";
import { SalesPipelineChart } from "@/components/reports/sales-pipeline-chart";
import { RevenueTrendChart } from "@/components/reports/revenue-trend-chart";
import { ProjectStatusChart } from "@/components/reports/project-status-chart";
import { SupportStatusChart } from "@/components/reports/support-status-chart";
import { StatusBarChart } from "@/components/reports/status-bar-chart";

export const metadata = {
  title: "Dashboard | Solar Steve",
};

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour ago`;
  const days = Math.floor(hours / 24);
  return `${days} day ago`;
}

function formatActionLabel(action: string): string {
  return action.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back! Here's your solar business overview." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Open Leads</p>
                <p className="text-2xl font-bold mt-1">{data.openLeads}</p>
                <p className="text-xs text-muted-foreground mt-1">+{data.newLeadsThisMonth} this month</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50"><Users className="h-5 w-5 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(data.pipelineValue)}</p>
                <p className="text-xs text-muted-foreground mt-1">{data.sentQuotes} sent quotes</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-50"><FileText className="h-5 w-5 text-purple-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Accepted Revenue</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(data.acceptedQuoteValue)}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(data.monthlyWonTotal)} this month</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-50"><DollarSign className="h-5 w-5 text-green-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Active Projects</p>
                <p className="text-2xl font-bold mt-1">{data.activeProjects}</p>
                <p className="text-xs text-muted-foreground mt-1">{data.completedThisMonth} completed this month</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50"><FolderOpen className="h-5 w-5 text-amber-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Open Tasks</p>
                <p className="text-2xl font-bold mt-1">{data.openTasks}</p>
                <p className="text-xs text-muted-foreground mt-1">{data.myTasks} assigned to me</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-orange-50"><ListTodo className="h-5 w-5 text-orange-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Overdue Tasks</p>
                <p className="text-2xl font-bold mt-1">{data.overdueTasks}</p>
                <p className="text-xs text-muted-foreground mt-1">Past due date</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50"><Clock className="h-5 w-5 text-red-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Open Tickets</p>
                <p className="text-2xl font-bold mt-1">{data.openTickets}</p>
                <p className="text-xs text-muted-foreground mt-1">Support requests</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50"><Headphones className="h-5 w-5 text-red-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Urgent Tickets</p>
                <p className="text-2xl font-bold mt-1">{data.urgentTickets}</p>
                <p className="text-xs text-muted-foreground mt-1">Critical priority</p>
              </div>
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-rose-50"><AlertTriangle className="h-5 w-5 text-rose-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SalesPipelineChart data={data.leadsByStatus} />
        <RevenueTrendChart data={data.quoteRevenueByMonth} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ProjectStatusChart data={data.projectsByStatus} />
        <SupportStatusChart data={data.supportByStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StatusBarChart data={data.tasksByStatus} title="Tasks by Status" />
        <StatusBarChart data={data.quotesByStatus} title="Quotes by Status" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent>
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            ) : (
              <div className="space-y-4">
                {data.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-xs font-medium">
                      {activity.action.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{formatActionLabel(activity.action)}</p>
                      <p className="text-xs text-muted-foreground">{activity.entity_type}</p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">{getTimeAgo(activity.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Link href="/leads/new"><Button variant="outline" className="w-full justify-start"><Users className="h-4 w-4 mr-2" /> New Lead</Button></Link>
            <Link href="/quotes/new"><Button variant="outline" className="w-full justify-start"><FileText className="h-4 w-4 mr-2" /> New Quote</Button></Link>
            <Link href="/projects"><Button variant="outline" className="w-full justify-start"><FolderOpen className="h-4 w-4 mr-2" /> View Projects</Button></Link>
            <Link href="/reports"><Button variant="outline" className="w-full justify-start"><CheckCircle className="h-4 w-4 mr-2" /> View Reports</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
