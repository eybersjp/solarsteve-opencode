"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSiteSurveyAction, updateSiteSurveyAction } from "./actions";
import { toast } from "sonner";
import type { SiteSurvey } from "@/types/database";

const surveySchema = z.object({
  site_address: z.string().min(1, "Site address is required"),
  lead_id: z.string().optional(),
  customer_id: z.string().optional(),
  roof_type: z.string().optional(),
  roof_condition: z.string().optional(),
  roof_orientation: z.string().optional(),
  available_roof_space: z.number().optional(),
  shading_notes: z.string().optional(),
  db_board_condition: z.string().optional(),
  main_breaker_size: z.string().optional(),
  phase_type: z.string().optional(),
  existing_inverter: z.string().optional(),
  existing_battery: z.string().optional(),
  existing_panels: z.string().optional(),
  generator_present: z.boolean().optional(),
  avg_monthly_usage_kwh: z.number().optional(),
  backup_requirements: z.string().optional(),
  critical_loads: z.string().optional(),
  geysers: z.boolean().optional(),
  underfloor_heating: z.boolean().optional(),
  pool_pump: z.boolean().optional(),
  air_conditioners: z.boolean().optional(),
  special_loads: z.string().optional(),
  technician_notes: z.string().optional(),
});

type SurveyFormData = z.infer<typeof surveySchema>;

interface SiteSurveyFormProps {
  initialData?: Partial<SiteSurvey>;
  mode?: "create" | "edit";
  leads?: { id: string; name: string }[];
  customers?: { id: string; name: string }[];
}

export function SiteSurveyForm({ initialData, mode = "create", leads = [], customers = [] }: SiteSurveyFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SurveyFormData>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      site_address: initialData?.site_address || "",
      lead_id: initialData?.lead_id || "",
      customer_id: initialData?.customer_id || "",
      roof_type: initialData?.roof_type || "",
      roof_condition: initialData?.roof_condition || "",
      roof_orientation: initialData?.roof_orientation || "",
      available_roof_space: initialData?.available_roof_space || undefined,
      shading_notes: initialData?.shading_notes || "",
      db_board_condition: initialData?.db_board_condition || "",
      main_breaker_size: initialData?.main_breaker_size || "",
      phase_type: initialData?.phase_type || "single_phase",
      existing_inverter: initialData?.existing_inverter || "",
      existing_battery: initialData?.existing_battery || "",
      existing_panels: initialData?.existing_panels || "",
      generator_present: initialData?.generator_present || false,
      avg_monthly_usage_kwh: initialData?.avg_monthly_usage_kwh || undefined,
      backup_requirements: initialData?.backup_requirements || "",
      critical_loads: initialData?.critical_loads || "",
      geysers: initialData?.geysers || false,
      underfloor_heating: initialData?.underfloor_heating || false,
      pool_pump: initialData?.pool_pump || false,
      air_conditioners: initialData?.air_conditioners || false,
      special_loads: initialData?.special_loads || "",
      technician_notes: initialData?.technician_notes || "",
    },
  });

  const formValues = useWatch() as SurveyFormData;

  const onSubmit = async (data: SurveyFormData) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        lead_id: data.lead_id && data.lead_id !== "__none__" ? data.lead_id : null,
        customer_id: data.customer_id && data.customer_id !== "__none__" ? data.customer_id : null,
      };

      const action = mode === "edit" && initialData?.id
        ? updateSiteSurveyAction(initialData.id, payload)
        : createSiteSurveyAction(payload);

      const result = await action;

      if (result.success) {
        toast.success(mode === "edit" ? "Site survey updated" : "Site survey created");
        router.push(result.data?.id ? `/site-surveys/${result.data.id}` : "/site-surveys");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to save site survey");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader><CardTitle>Client & Site</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Lead (optional)</Label>
              <Select value={formValues.lead_id || ""} onValueChange={(v) => setValue("lead_id", v === "__none__" ? "" : v || "")}>
                <SelectTrigger><SelectValue placeholder="Select lead..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {leads.map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>{lead.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Customer (optional)</Label>
              <Select value={formValues.customer_id || ""} onValueChange={(v) => setValue("customer_id", v === "__none__" ? "" : v || "")}>
                <SelectTrigger><SelectValue placeholder="Select customer..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site_address">Site Address *</Label>
            <Input id="site_address" {...register("site_address")} />
            {errors.site_address && (
              <p className="text-sm text-red-500">{errors.site_address.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Roof Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Roof Type</Label>
              <Select value={formValues.roof_type} onValueChange={(v) => v && setValue("roof_type", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tile">Tile</SelectItem>
                  <SelectItem value="metal">Metal/IBR</SelectItem>
                  <SelectItem value="flat">Flat/Concrete</SelectItem>
                  <SelectItem value="thatch">Thatch</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Roof Condition</Label>
              <Select value={formValues.roof_condition} onValueChange={(v) => v && setValue("roof_condition", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="poor">Poor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Roof Orientation</Label>
              <Select value={formValues.roof_orientation} onValueChange={(v) => v && setValue("roof_orientation", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="north">North</SelectItem>
                  <SelectItem value="south">South</SelectItem>
                  <SelectItem value="east">East</SelectItem>
                  <SelectItem value="west">West</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Available Roof Space (m²)</Label>
              <Input type="number" {...register("available_roof_space")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Shading Notes</Label>
            <Textarea rows={2} {...register("shading_notes")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Electrical Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>DB Board Condition</Label>
              <Select value={formValues.db_board_condition} onValueChange={(v) => v && setValue("db_board_condition", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="needs_upgrade">Needs Upgrade</SelectItem>
                  <SelectItem value="new_required">New Required</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Main Breaker Size</Label>
              <Input {...register("main_breaker_size")} placeholder="e.g. 60A" />
            </div>
            <div className="space-y-2">
              <Label>Phase Type</Label>
              <Select value={formValues.phase_type} onValueChange={(v) => v && setValue("phase_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single_phase">Single Phase</SelectItem>
                  <SelectItem value="three_phase">Three Phase</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Avg Monthly Usage (kWh)</Label>
              <Input type="number" {...register("avg_monthly_usage_kwh")} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Loads & Requirements</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="geysers" checked={formValues.geysers} onCheckedChange={(c) => setValue("geysers", c as boolean)} />
              <Label htmlFor="geysers">Geysers</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="underfloor" checked={formValues.underfloor_heating} onCheckedChange={(c) => setValue("underfloor_heating", c as boolean)} />
              <Label htmlFor="underfloor">Underfloor Heating</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="pool" checked={formValues.pool_pump} onCheckedChange={(c) => setValue("pool_pump", c as boolean)} />
              <Label htmlFor="pool">Pool Pump</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="ac" checked={formValues.air_conditioners} onCheckedChange={(c) => setValue("air_conditioners", c as boolean)} />
              <Label htmlFor="ac">Air Conditioners</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="generator" checked={formValues.generator_present} onCheckedChange={(c) => setValue("generator_present", c as boolean)} />
              <Label htmlFor="generator">Generator Present</Label>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Backup Requirements</Label>
            <Textarea rows={2} {...register("backup_requirements")} placeholder="e.g. Full house backup, critical loads only..." />
          </div>
          <div className="space-y-2">
            <Label>Critical Loads</Label>
            <Textarea rows={2} {...register("critical_loads")} placeholder="e.g. Fridges, security, lights..." />
          </div>
          <div className="space-y-2">
            <Label>Special Loads</Label>
            <Textarea rows={2} {...register("special_loads")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Technician Notes</CardTitle></CardHeader>
        <CardContent>
          <Textarea rows={3} {...register("technician_notes")} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : mode === "edit" ? "Update Survey" : "Save Survey"}</Button>
      </div>
    </form>
  );
}
