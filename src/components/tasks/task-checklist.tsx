"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleChecklistItem } from "@/lib/tasks/checklist";
import { updateTaskChecklistAction } from "@/app/(dashboard)/tasks/actions";
import type { ChecklistItem } from "@/types/database";

interface TaskChecklistProps {
  taskId: string;
  items: ChecklistItem[];
}

export function TaskChecklist({ taskId, items }: TaskChecklistProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggle = (id: string) => {
    startTransition(async () => {
      const updated = toggleChecklistItem(items, id);
      await updateTaskChecklistAction(taskId, updated);
      router.refresh();
    });
  };

  return (
    <div>
      {totalCount > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-muted-foreground">
              {completedCount} of {totalCount} complete
            </span>
            <span className="font-medium">{percent}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      )}
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No checklist items</p>
        ) : (
          items.map((item) => (
            <label
              key={item.id}
              className="flex items-center gap-3 py-1 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => handleToggle(item.id)}
                disabled={isPending}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary disabled:opacity-50"
              />
              <span
                className={`text-sm flex-1 ${
                  item.completed ? "line-through text-muted-foreground" : ""
                }`}
              >
                {item.text}
              </span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
