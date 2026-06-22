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

const COLORS: Record<string, string> = {
  new_lead: "#3b82f6",
  contacted: "#8b5cf6",
  qualified: "#6366f1",
  site_visit_booked: "#06b6d4",
  quote_in_progress: "#eab308",
  quote_sent: "#f97316",
  negotiation: "#f59e0b",
  won: "#22c55e",
  lost: "#ef4444",
};

interface SalesPipelineChartProps {
  data: { status: string; count: number }[];
}

export function SalesPipelineChart({ data }: SalesPipelineChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Sales Pipeline</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-8 text-center">No lead data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Sales Pipeline</CardTitle></CardHeader>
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
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.status] || "#6b7280"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
