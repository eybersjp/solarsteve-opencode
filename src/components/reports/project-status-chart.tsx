"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = [
  "#3b82f6", "#8b5cf6", "#6366f1", "#06b6d4", "#eab308",
  "#f97316", "#f59e0b", "#22c55e", "#14b8a6", "#10b981",
  "#6b7280", "#ef4444",
];

interface ProjectStatusChartProps {
  data: { status: string; count: number }[];
}

export function ProjectStatusChart({ data }: ProjectStatusChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Project Status</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">No project data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Project Status</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={((props: { payload: { status: string; count: number } }) =>
                `${props.payload.status.replace(/_/g, " ")}: ${props.payload.count}`
              ) as never}
              labelLine
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: unknown, name: unknown) => [value as number, String(name).replace(/_/g, " ")]}
            />
            <Legend formatter={(value: unknown) => String(value).replace(/_/g, " ")} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
