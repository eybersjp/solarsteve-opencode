"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateTaskStatusAction,
  deleteTaskAction,
} from "@/app/(dashboard)/tasks/actions";
import { getNextValidTaskStatuses } from "@/lib/tasks/status";
import { TASK_STATUSES } from "@/lib/constants";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { TaskStatus } from "@/types/database";

function getStatusInfo(value: string) {
  const status = TASK_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

interface TaskStatusActionsProps {
  taskId: string;
  currentStatus: TaskStatus;
}

export function TaskStatusActions({
  taskId,
  currentStatus,
}: TaskStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const nextStatuses = getNextValidTaskStatuses(currentStatus);

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      const result = await updateTaskStatusAction(taskId, status);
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
      const result = await deleteTaskAction(taskId);
      if (result.success) {
        router.push("/tasks");
      }
    });
  };

  if (nextStatuses.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">No further status transitions available.</p>
      </div>
    );
  }

  const transitionColors: Record<string, string> = {
    todo: "bg-gray-600 hover:bg-gray-700",
    in_progress: "bg-blue-600 hover:bg-blue-700",
    waiting: "bg-yellow-600 hover:bg-yellow-700",
    blocked: "bg-red-600 hover:bg-red-700",
    done: "bg-green-600 hover:bg-green-700",
  };

  return (
    <div className="space-y-2">
      {nextStatuses.map((status) => (
        <button
          key={status}
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange(status)}
          className={`w-full px-4 py-2 text-white rounded-lg text-sm font-medium disabled:opacity-50 ${transitionColors[status] || "bg-gray-600 hover:bg-gray-700"}`}
        >
          Mark as {getStatusInfo(status).label}
        </button>
      ))}
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="w-full px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 text-sm font-medium disabled:opacity-50"
      >
        Delete Task
      </button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={confirmDelete}
        loading={isPending}
      />
    </div>
  );
}
