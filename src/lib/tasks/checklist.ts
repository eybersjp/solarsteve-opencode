import type { ChecklistItem } from "@/types/database";

let _idCounter = 0;

export function generateChecklistId(): string {
  _idCounter += 1;
  return `cl_${Date.now()}_${_idCounter}`;
}

export function resetChecklistIdCounter(): void {
  _idCounter = 0;
}

export function validateChecklistItemText(text: string): boolean {
  return typeof text === "string" && text.trim().length > 0;
}

export function createChecklistItem(text: string): ChecklistItem {
  if (!validateChecklistItemText(text)) {
    throw new Error("Checklist item text cannot be empty");
  }
  return {
    id: generateChecklistId(),
    text: text.trim(),
    completed: false,
    completed_at: null,
    completed_by: null,
  };
}

export function validateChecklistItems(items: unknown): ChecklistItem[] {
  if (!Array.isArray(items)) {
    throw new Error("Checklist must be an array");
  }
  for (const item of items) {
    if (!item || typeof item !== "object") {
      throw new Error("Each checklist item must be an object");
    }
    if (typeof (item as ChecklistItem).id !== "string" || !(item as ChecklistItem).id) {
      throw new Error("Each checklist item must have a valid id");
    }
    if (typeof (item as ChecklistItem).text !== "string" || !(item as ChecklistItem).text.trim()) {
      throw new Error("Each checklist item must have non-empty text");
    }
    if (typeof (item as ChecklistItem).completed !== "boolean") {
      throw new Error("Each checklist item must have a completed boolean");
    }
  }
  return items as ChecklistItem[];
}

export function addChecklistItem(
  items: ChecklistItem[],
  text: string
): ChecklistItem[] {
  if (!validateChecklistItemText(text)) {
    throw new Error("Checklist item text cannot be empty");
  }
  const newItem = createChecklistItem(text);
  return [...items, newItem];
}

export function updateChecklistItemText(
  items: ChecklistItem[],
  itemId: string,
  text: string
): ChecklistItem[] {
  if (!validateChecklistItemText(text)) {
    throw new Error("Checklist item text cannot be empty");
  }
  return items.map((item) =>
    item.id === itemId ? { ...item, text: text.trim() } : item
  );
}

export function removeChecklistItem(
  items: ChecklistItem[],
  id: string
): ChecklistItem[] {
  return items.filter((item) => item.id !== id);
}

export function toggleChecklistItem(
  items: ChecklistItem[],
  id: string,
  userId?: string | null
): ChecklistItem[] {
  return items.map((item) =>
    item.id === id
      ? {
          ...item,
          completed: !item.completed,
          completed_at: !item.completed
            ? new Date().toISOString()
            : null,
          completed_by: !item.completed ? userId || null : null,
        }
      : item
  );
}

export function calculateChecklistProgress(
  items: ChecklistItem[]
): { completed: number; total: number; percent: number } {
  const total = items.length;
  const completed = items.filter((item) => item.completed).length;
  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}
