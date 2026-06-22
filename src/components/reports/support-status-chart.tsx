"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_COLORS: Record<string, string> = {
  new: "#3b82f6",
  assigned: "#8b5cf6",
  in_progress: "#eab308",
  waiting_customer: "#f97316",
  waiting_parts: "#f59e0b",
  resolved: "#22c55e",
  closed: "#6b7280",
};

interface SupportStatusChartProps {
  data: { status: string; count: number }[];
}

export function SupportStatusChart({ data }: SupportStatusChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Support Tickets</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">No support data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Support Tickets by Status</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="status"
              tickFormatter={(v: unknown) => String(v).replace(/_/g, " ")}
              tick={{ fontSize: 11 }}
            />
            <YAxis allowDecimals={false} />
            <Tooltip
              formatter={(value: unknown) => [value as number, "Tickets"]}
              labelFormatter={(label: unknown) => String(label).replace(/_/g, " ")}
            />
            <Bar dataKey="count" name="Tickets">
              {data.map((entry) => (
                <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#6b7280"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
