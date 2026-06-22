"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { archiveEquipmentAction } from "./actions";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { toast } from "sonner";

interface Props {
  equipmentId: string;
}

export function ArchiveEquipmentButton({ equipmentId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleArchive = async () => {
    setShowConfirm(false);
    setLoading(true);
    const result = await archiveEquipmentAction(equipmentId);
    setLoading(false);

    if (result.success) {
      toast.success("Equipment archived");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to archive equipment");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className="inline-flex items-center justify-center px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
      >
        {loading ? "Archiving..." : "Archive"}
      </button>
      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        title="Archive Equipment"
        description="Are you sure you want to archive this equipment item? It will be hidden from active lists but can be reactivated later."
        confirmLabel="Archive"
        variant="destructive"
        onConfirm={handleArchive}
        loading={loading}
      />
    </>
  );
}
