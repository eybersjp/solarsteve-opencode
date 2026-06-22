"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTicketAction, updateTicketAction } from "@/app/(dashboard)/support/actions";
import type { TicketFormOptions } from "@/lib/data/support";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface TicketFormProps {
  formOptions: TicketFormOptions;
  initialData?: {
    id?: string;
    subject?: string;
    description?: string;
    issue_category?: string;
    priority?: string;
    customer_id?: string;
    project_id?: string;
  };
  mode?: "create" | "edit";
}

export function TicketForm({ formOptions, initialData, mode = "create" }: TicketFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState(initialData?.subject || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [category, setCategory] = useState(initialData?.issue_category || "");
  const [priority, setPriority] = useState(initialData?.priority || "medium");
  const [customerId, setCustomerId] = useState(initialData?.customer_id || "");
  const [projectId, setProjectId] = useState(initialData?.project_id || "");

  const onSubmit = async () => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!category) { toast.error("Category is required"); return; }
    if (!description.trim()) { toast.error("Description is required"); return; }

    setLoading(true);

    const ticketCategory = category as "inverter_fault" | "battery_fault" | "solar_production" | "monitoring" | "breaker_tripping" | "no_backup" | "low_savings" | "communication" | "customer_training" | "other";
    const ticketPriority = priority as "low" | "medium" | "high" | "critical";

    let result;
    if (mode === "edit" && initialData?.id) {
      result = await updateTicketAction(initialData.id, {
        subject: subject.trim(),
        description: description.trim(),
        issue_category: ticketCategory,
        priority: ticketPriority,
      });
    } else {
      result = await createTicketAction({
        subject: subject.trim(),
        description: description.trim(),
        issue_category: ticketCategory,
        priority: ticketPriority,
        customer_id: customerId || undefined,
        project_id: projectId || undefined,
      });
    }
    setLoading(false);

    if (result.success) {
      toast.success(mode === "edit" ? "Ticket updated" : "Ticket created");
      router.push(mode === "edit" && initialData?.id ? `/support/${initialData.id}` : `/support/${result.data?.id}`);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to save ticket");
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Ticket Details</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Subject *</Label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of the issue"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Category *</Label>
            <Select value={category} onValueChange={(v) => setCategory(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {formOptions.categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v || "medium")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {formOptions.priorities.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Customer</Label>
            <Select value={customerId} onValueChange={(v) => setCustomerId(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select customer (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {formOptions.customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Project</Label>
            <Select value={projectId} onValueChange={(v) => setProjectId(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select project (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {formOptions.projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Description *</Label>
          <Textarea
            rows={6}
            placeholder="Detailed description of the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => router.back()} type="button">
            Cancel
          </Button>
          <Button onClick={onSubmit} disabled={loading}>
            {loading ? "Creating..." : mode === "edit" ? "Update Ticket" : "Create Ticket"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
