"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateProjectStatusAction,
  deleteProjectAction,
} from "@/app/(dashboard)/projects/actions";
import { getNextValidProjectStatuses } from "@/lib/projects/status";
import { PROJECT_STATUSES } from "@/lib/constants";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { ProjectStatus } from "@/types/database";

function getStatusInfo(value: string) {
  const status = PROJECT_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

interface ProjectStatusActionsProps {
  projectId: string;
  currentStatus: ProjectStatus;
}

export function ProjectStatusActions({
  projectId,
  currentStatus,
}: ProjectStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const nextStatuses = getNextValidProjectStatuses(currentStatus);

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      const result = await updateProjectStatusAction(projectId, status);
      if (result.success) {
        router.refresh();
      }
    });
  };

  const handleDelete = () => {
    setConfirmOpen(true);
  };

  const confirmDelete = () => {
    setConfirmOpen(false);
    startTransition(async () => {
      const result = await deleteProjectAction(projectId);
      if (result.success) {
        router.push("/projects");
      }
    });
  };

  const normalStatuses = nextStatuses.filter(
    (s) => s !== "on_hold" && s !== "cancelled"
  );

  return (
    <div className="space-y-2">
      {normalStatuses.length > 0 &&
        normalStatuses.map((status) => (
          <button
            key={status}
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange(status)}
            className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium disabled:opacity-50"
          >
            Move to {getStatusInfo(status).label}
          </button>
        ))}
      {nextStatuses.includes("on_hold") && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("on_hold")}
          className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm font-medium disabled:opacity-50"
        >
          Put on Hold
        </button>
      )}
      {currentStatus === "on_hold" &&
        nextStatuses.length > 0 && (
          <>
            {nextStatuses
              .filter((s) => s !== "on_hold")
              .map((status) => (
                <button
                  key={status}
                  type="button"
                  disabled={isPending}
                  onClick={() => handleStatusChange(status)}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
                >
                  Resume - {getStatusInfo(status).label}
                </button>
              ))}
          </>
        )}
      {nextStatuses.includes("cancelled") && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("cancelled")}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50"
        >
          Cancel Project
        </button>
      )}
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 text-sm font-medium disabled:opacity-50"
      >
        Delete Project
      </button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Project"
        description="Are you sure you want to delete this project? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
        loading={isPending}
      />
    </div>
  );
}
