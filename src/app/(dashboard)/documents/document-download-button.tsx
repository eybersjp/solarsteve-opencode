"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { createDocumentDownloadUrlAction } from "./actions";

interface Props {
  documentId: string;
  filename?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "icon";
  onDownload?: () => void;
}

export function DocumentDownloadButton({
  documentId,
  filename,
  variant = "outline",
  size = "sm",
  onDownload,
}: Props) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const result = await createDocumentDownloadUrlAction(documentId);

      if (result.url) {
        const a = document.createElement("a");
        a.href = result.url;
        a.download = filename || "document";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        onDownload?.();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleDownload}
      disabled={loading}
      aria-label={filename ? `Download ${filename}` : "Download document"}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
    </Button>
  );
}
