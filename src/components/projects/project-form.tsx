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
import { createProjectAction } from "@/app/(dashboard)/projects/actions";
import { toast } from "sonner";
import type { ProjectFormOptions } from "@/lib/data/projects";

interface ProjectFormProps {
  formOptions?: ProjectFormOptions;
  initialData?: {
    lead_id?: string;
    customer_id?: string;
    design_id?: string;
    quote_id?: string;
  };
}

export function ProjectForm({ formOptions, initialData }: ProjectFormProps) {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [customerId, setCustomerId] = useState(
    initialData?.customer_id || ""
  );
  const [leadId, setLeadId] = useState(initialData?.lead_id || "");
  const [quoteId, setQuoteId] = useState(initialData?.quote_id || "");
  const [siteAddress, setSiteAddress] = useState("");
  const [installationDate, setInstallationDate] = useState("");
  const [commissioningDate, setCommissioningDate] = useState("");
  const [notes, setNotes] = useState("");
  const router = useRouter();

  const onSubmit = async () => {
    if (!title.trim()) {
      toast.error("Project title is required");
      return;
    }

    setLoading(true);
    const result = await createProjectAction({
      title: title.trim(),
      customer_id: customerId || undefined,
      lead_id: leadId || undefined,
      quote_id: quoteId || undefined,
      site_address: siteAddress || undefined,
      installation_date: installationDate || undefined,
      commissioning_date: commissioningDate || undefined,
      notes: notes || undefined,
    });
    setLoading(false);

    if (result.success) {
      toast.success("Project created successfully");
      router.push(
        result.data?.id ? `/projects/${result.data.id}` : "/projects"
      );
    } else {
      toast.error(result.error || "Failed to create project");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Residential Solar Installation - Sandton"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={(value) => value && setCustomerId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer..." />
                </SelectTrigger>
                <SelectContent>
                  {(formOptions?.customers || []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Lead</Label>
              <Select value={leadId} onValueChange={(value) => value && setLeadId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select lead..." />
                </SelectTrigger>
                <SelectContent>
                  {(formOptions?.leads || []).map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>From Accepted Quote</Label>
              <Select value={quoteId} onValueChange={(value) => value && setQuoteId(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select quote (optional)..." />
              </SelectTrigger>
              <SelectContent>
                {(formOptions?.quotes || []).map((q) => (
                  <SelectItem key={q.id} value={q.id}>
                    {q.quote_number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="installation_date">Installation Date</Label>
              <Input
                id="installation_date"
                type="date"
                value={installationDate}
                onChange={(e) => setInstallationDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="commissioning_date">Commissioning Date</Label>
              <Input
                id="commissioning_date"
                type="date"
                value={commissioningDate}
                onChange={(e) => setCommissioningDate(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site_address">Site Address</Label>
            <Input
              id="site_address"
              placeholder="Site address"
              value={siteAddress}
              onChange={(e) => setSiteAddress(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button onClick={onSubmit} disabled={loading}>
          {loading ? "Saving..." : "Create Project"}
        </Button>
      </div>
    </div>
  );
}
