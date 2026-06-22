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

const COLORS = [
  "#3b82f6", "#8b5cf6", "#6366f1", "#06b6d4", "#eab308",
  "#f97316", "#f59e0b", "#22c55e", "#14b8a6", "#10b981",
  "#6b7280", "#ef4444",
];

interface StatusBarChartProps {
  data: { status: string; count: number }[];
  title: string;
}

export function StatusBarChart({ data, title }: StatusBarChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">No data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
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
              formatter={(value: unknown) => [value as number, "Count"]}
              labelFormatter={(label: unknown) => String(label).replace(/_/g, " ")}
            />
            <Bar dataKey="count" name="Count">
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
