"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { TICKET_CATEGORIES, TASK_PRIORITIES } from "@/lib/constants";
import { createTicketAction } from "@/app/(dashboard)/support/actions";
import { toast } from "sonner";

export function PortalTicketForm() {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("medium");
  const [description, setDescription] = useState("");

  const onSubmit = async () => {
    if (!category) { toast.error("Please select a category"); return; }
    if (!description.trim()) { toast.error("Please describe your issue"); return; }

    const ticketCategory = category as "inverter_fault" | "battery_fault" | "solar_production" | "monitoring" | "breaker_tripping" | "no_backup" | "low_savings" | "communication" | "customer_training" | "other";

    setLoading(true);
    const result = await createTicketAction({
      subject: description,
      issue_category: ticketCategory,
      priority: priority as "low" | "medium" | "high" | "critical",
      description,
    });
    setLoading(false);

    if (result.success) {
      toast.success("Ticket submitted successfully");
      setCategory("");
      setPriority("medium");
      setDescription("");
    } else {
      toast.error(result.error || "Failed to submit ticket");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader title="Submit a Support Ticket" description="We'll get back to you as soon as possible" />

      <Card>
        <CardHeader><CardTitle>Issue Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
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

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={5}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Button onClick={onSubmit} disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit Ticket"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
