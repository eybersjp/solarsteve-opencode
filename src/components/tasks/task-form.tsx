"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createTaskAction, updateTaskAction } from "@/app/(dashboard)/tasks/actions";
import { addChecklistItem, removeChecklistItem, toggleChecklistItem } from "@/lib/tasks/checklist";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import type { TaskFormOptions } from "@/lib/data/tasks";
import type { ProjectTask, ChecklistItem } from "@/types/database";

interface TaskFormProps {
  formOptions: TaskFormOptions;
  initialData?: ProjectTask;
  preselectedProjectId?: string;
}

export function TaskForm({ formOptions, initialData, preselectedProjectId }: TaskFormProps) {
  const [loading, setLoading] = useState(false);
  const [projectId, setProjectId] = useState(initialData?.project_id || preselectedProjectId || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [assignedTo, setAssignedTo] = useState(initialData?.assigned_to || "");
  const [dueDate, setDueDate] = useState(initialData?.due_date || "");
  const [priority, setPriority] = useState(initialData?.priority || "medium");
  const [checklist, setChecklist] = useState<ChecklistItem[]>(initialData?.checklist || []);
  const [newChecklistText, setNewChecklistText] = useState("");
  const router = useRouter();

  const handleAddChecklistItem = () => {
    if (!newChecklistText.trim()) return;
    setChecklist((prev) => addChecklistItem(prev, newChecklistText));
    setNewChecklistText("");
  };

  const handleRemoveChecklistItem = (id: string) => {
    setChecklist((prev) => removeChecklistItem(prev, id));
  };

  const handleToggleChecklistItem = (id: string) => {
    setChecklist((prev) => toggleChecklistItem(prev, id));
  };

  const onSubmit = async () => {
    if (!title.trim()) {
      toast.error("Task title is required");
      return;
    }
    if (!projectId) {
      toast.error("Project is required");
      return;
    }

    setLoading(true);
    const input = {
      project_id: projectId,
      title: title.trim(),
      description: description || undefined,
      assigned_to: assignedTo || undefined,
      due_date: dueDate || undefined,
      priority: priority || "medium",
    };

    let result;
    if (initialData) {
      result = await updateTaskAction(initialData.id, { ...input, status: initialData.status });

      if (result.success && checklist) {
        const { updateTaskChecklistAction } = await import("@/app/(dashboard)/tasks/actions");
        await updateTaskChecklistAction(initialData.id, checklist);
      }
    } else {
      result = await createTaskAction(input);
    }
    setLoading(false);

    if (result.success) {
      toast.success(initialData ? "Task updated" : "Task created");
      router.push(result.data?.id ? `/tasks/${result.data.id}` : "/tasks");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save task");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">Project *</Label>
            <Select value={projectId} onValueChange={(v) => v && setProjectId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select project..." />
              </SelectTrigger>
              <SelectContent>
                {formOptions.projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Install inverter at customer site"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => v && setPriority(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority..." />
                </SelectTrigger>
                <SelectContent>
                  {formOptions.priorities.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assignee</Label>
              <Select value={assignedTo || ""} onValueChange={(v) => setAssignedTo(v || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Unassigned</SelectItem>
                  {formOptions.members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="due_date">Due Date</Label>
            <Input
              id="due_date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {checklist.length > 0 && (
            <div className="space-y-2 mb-4">
              {checklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => handleToggleChecklistItem(item.id)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span
                    className={`flex-1 text-sm ${
                      item.completed ? "line-through text-muted-foreground" : ""
                    }`}
                  >
                    {item.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklistItem(item.id)}
                    className="text-muted-foreground hover:text-red-600 transition-colors"
                    aria-label={`Remove ${item.text}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Input
              placeholder="Add checklist item..."
              value={newChecklistText}
              onChange={(e) => setNewChecklistText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddChecklistItem();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleAddChecklistItem}
              disabled={!newChecklistText.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button onClick={onSubmit} disabled={loading}>
          {loading ? "Saving..." : initialData ? "Update Task" : "Create Task"}
        </Button>
      </div>
    </div>
  );
}
