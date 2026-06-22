import { getPortalDashboardData } from "@/lib/data/portal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { formatDate } from "@/lib/formatters";
import { FolderOpen, FileText, Paperclip, TrendingUp } from "lucide-react";
import Link from "next/link";

export default async function PortalDashboardPage() {
  const data = await getPortalDashboardData();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome to your customer portal"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link href="/portal/projects">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <FolderOpen className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.activeProjects}</p>
                  <p className="text-sm text-muted-foreground">Active Projects</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/portal/quotes">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.openQuotes}</p>
                  <p className="text-sm text-muted-foreground">Open Quotes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/portal/documents">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <Paperclip className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.recentDocuments.length}</p>
                  <p className="text-sm text-muted-foreground">Documents</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.projectMilestones.length}</p>
                <p className="text-sm text-muted-foreground">Pending Milestones</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Documents</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentDocuments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents yet.</p>
            ) : (
              <div className="space-y-3">
                {data.recentDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <p className="text-sm font-medium">{doc.title}</p>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(doc.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Milestones</CardTitle>
          </CardHeader>
          <CardContent>
            {data.projectMilestones.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending milestones.</p>
            ) : (
              <div className="space-y-3">
                {data.projectMilestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{ms.title}</p>
                      {ms.projects && (
                        <p className="text-xs text-muted-foreground">
                          {ms.projects.title}
                        </p>
                      )}
                    </div>
                    {ms.due_date && (
                      <span className="text-xs text-muted-foreground">
                        Due: {formatDate(ms.due_date)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
