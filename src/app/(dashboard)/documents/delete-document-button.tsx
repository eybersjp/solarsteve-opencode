"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { deleteDocumentAction } from "./actions";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { toast } from "sonner";

interface Props {
  documentId: string;
}

export function DeleteDocumentButton({ documentId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setShowConfirm(false);
    setLoading(true);
    const result = await deleteDocumentAction(documentId);
    setLoading(false);

    if (result.success) {
      toast.success("Document deleted");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to delete document");
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className="text-destructive hover:text-destructive"
        aria-label="Delete document"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </Button>
      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        title="Delete Document"
        description="Are you sure you want to delete this document? This action cannot be undone. The file will be permanently removed from storage."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={loading}
      />
    </>
  );
}
