"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPortalTicketAction } from "@/app/(portal)/portal/tickets/actions";
import { TICKET_CATEGORIES, TASK_PRIORITIES } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface PortalTicketCreateFormProps {
  projects: { id: string; title: string }[];
}

export function PortalTicketCreateForm({ projects }: PortalTicketCreateFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("medium");
  const [projectId, setProjectId] = useState("");
  const [description, setDescription] = useState("");

  const onSubmit = async () => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!category) { toast.error("Please select a category"); return; }
    if (!description.trim()) { toast.error("Please describe your issue"); return; }

    const ticketCategory = category as "inverter_fault" | "battery_fault" | "solar_production" | "monitoring" | "breaker_tripping" | "no_backup" | "low_savings" | "communication" | "customer_training" | "other";

    setLoading(true);
    const result = await createPortalTicketAction({
      subject: subject.trim(),
      issue_category: ticketCategory,
      priority: priority as "low" | "medium" | "high" | "critical",
      description: description.trim(),
      project_id: projectId || undefined,
    });
    setLoading(false);

    if (result.success) {
      toast.success("Ticket submitted successfully");
      router.push("/portal/tickets");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to submit ticket");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Submit a Support Ticket" description="We'll get back to you as soon as possible" />

      <Card>
        <CardHeader><CardTitle>Issue Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Subject *</Label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
            />
          </div>

          <div className="space-y-2">
            <Label>Category *</Label>
            <Select value={category} onValueChange={(v) => setCategory(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {TICKET_CATEGORIES.map((cat) => (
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
                {TASK_PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {projects.length > 0 && (
            <div className="space-y-2">
              <Label>Related Project</Label>
              <Select value={projectId} onValueChange={(v) => setProjectId(v || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a project (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Description *</Label>
            <Textarea
              rows={5}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => router.back()}
              type="button"
            >
              Cancel
            </Button>
            <Button onClick={onSubmit} disabled={loading}>
              {loading ? "Submitting..." : "Submit Ticket"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
