import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  label: string;
  color?: string;
  className?: string;
}

export function StatusBadge({ label, color, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        color || "bg-gray-100 text-gray-800",
        className
      )}
    >
      {label}
    </span>
  );
}
