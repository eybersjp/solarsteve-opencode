import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  iconBg?: string;
  iconColor?: string;
}

export function MetricCard({ title, value, subtitle, icon, iconBg = "bg-blue-50", iconColor = "text-blue-600" }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3">
          {icon && (
            <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${iconBg} ${iconColor}`}>
              {icon}
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
