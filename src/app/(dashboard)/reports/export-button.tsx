"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useSearchParams } from "next/navigation";

interface ExportButtonProps {
  label: string;
  reportType: string;
}

export function ExportButton({ label, reportType }: ExportButtonProps) {
  const searchParams = useSearchParams();
  const range = searchParams.get("range") || "last_30_days";

  const handleExport = () => {
    const params = new URLSearchParams({ type: reportType, range });
    window.open(`/reports/export?${params.toString()}`, "_blank");
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="h-4 w-4 mr-2" />
      {label}
    </Button>
  );
}
