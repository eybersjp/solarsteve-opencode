import { getTeamWorkload } from "@/lib/data/tasks";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import Link from "next/link";

export const metadata = {
  title: "Team Workload | Solar Steve",
};

const statusColors: Record<string, string> = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  waiting: "bg-yellow-100 text-yellow-800",
  blocked: "bg-red-100 text-red-800",
  done: "bg-green-100 text-green-800",
};

const statusLabels: Record<string, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  waiting: "Waiting",
  blocked: "Blocked",
  done: "Done",
};

const maxBarWidth = 300;

export default async function WorkloadPage() {
  const workload = await getTeamWorkload();

  return (
    <div>
      <PageHeader
        title="Team Workload"
        description="Task distribution across team members"
      >
        <Link
          href="/tasks"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
        >
          All Tasks
        </Link>
      </PageHeader>

      {workload.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No tasks assigned to team members yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {workload.map((entry) => {
            const maxCount = Math.max(entry.todo, entry.in_progress, entry.waiting, entry.blocked, entry.done, 1);
            const barScale = (count: number) => Math.round((count / maxCount) * maxBarWidth);
            return (
              <Card key={entry.userId}>
                <CardHeader>
                  <CardTitle className="text-base">{entry.fullName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm text-muted-foreground">Total tasks</span>
                    <span className="text-lg font-bold">{entry.total}</span>
                  </div>
                  <div className="space-y-3">
                    {(["todo", "in_progress", "waiting", "blocked", "done"] as const).map((status) => {
                      const count = entry[status];
                      if (count === 0) return null;
                      return (
                        <div key={status} className="flex items-center gap-3">
                          <StatusBadge
                            label={statusLabels[status]}
                            color={statusColors[status]}
                          />
                          <div className="flex-1">
                            <div className="h-5 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${statusColors[status]}`}
                                style={{ width: `${barScale(count)}px` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium w-8 text-right">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
