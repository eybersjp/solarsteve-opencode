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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SYSTEM_TYPES, DEFAULT_SUN_HOURS, DEFAULT_SYSTEM_EFFICIENCY, SOUTH_AFRICAN_TARIFF } from "@/lib/constants";
import { createSystemDesignAction, updateSystemDesignAction } from "./actions";
import { getDesignWarnings } from "@/lib/solar/design-warnings";
import { toast } from "sonner";
import type { SystemDesign, Equipment } from "@/types/database";

const designSchema = z.object({
  system_type: z.string().min(1, "System type is required"),
  lead_id: z.string().optional(),
  customer_id: z.string().optional(),
  inverter_brand: z.string().optional(),
  inverter_model: z.string().optional(),
  inverter_size_kw: z.number().optional(),
  num_inverters: z.number().optional(),
  battery_brand: z.string().optional(),
  battery_model: z.string().optional(),
  battery_capacity_kwh: z.number().optional(),
  num_batteries: z.number().optional(),
  panel_brand: z.string().optional(),
  panel_wattage: z.number().optional(),
  num_panels: z.number().optional(),
  mounting_type: z.string().optional(),
  backup_load_notes: z.string().optional(),
  technical_notes: z.string().optional(),
});

type DesignFormData = z.infer<typeof designSchema>;

function calculateDesign(data: DesignFormData) {
  const numPanels = data.num_panels || 0;
  const panelWattage = data.panel_wattage || 0;
  const numBatteries = data.num_batteries || 0;
  const batteryCapacity = data.battery_capacity_kwh || 0;

  const totalPvKwp = numPanels > 0 && panelWattage > 0
    ? (numPanels * panelWattage) / 1000
    : null;

  const totalBatteryKwh = numBatteries > 0 && batteryCapacity > 0
    ? numBatteries * batteryCapacity
    : null;

  const estDaily = totalPvKwp
    ? totalPvKwp * DEFAULT_SUN_HOURS * DEFAULT_SYSTEM_EFFICIENCY
    : null;

  const estMonthly = estDaily ? estDaily * 30 : null;
  const estSavings = estMonthly ? estMonthly * SOUTH_AFRICAN_TARIFF : null;

  return { totalPvKwp, totalBatteryKwh, estDaily, estMonthly, estSavings };
}

interface DesignFormProps {
  initialData?: Partial<SystemDesign>;
  mode?: "create" | "edit";
  leads?: { id: string; name: string }[];
  customers?: { id: string; name: string }[];
  panels?: Equipment[];
  inverters?: Equipment[];
  batteries?: Equipment[];
}

export function DesignForm({
  initialData,
  mode = "create",
  leads = [],
  customers = [],
  panels = [],
  inverters = [],
  batteries = [],
}: DesignFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DesignFormData>({
    resolver: zodResolver(designSchema),
    defaultValues: {
      system_type: initialData?.system_type || "hybrid",
      lead_id: initialData?.lead_id || "",
      customer_id: initialData?.customer_id || "",
      inverter_brand: initialData?.inverter_brand || "",
      inverter_model: initialData?.inverter_model || "",
      inverter_size_kw: initialData?.inverter_size_kw || undefined,
      num_inverters: initialData?.num_inverters || 1,
      battery_brand: initialData?.battery_brand || "",
      battery_model: initialData?.battery_model || "",
      battery_capacity_kwh: initialData?.battery_capacity_kwh || undefined,
      num_batteries: initialData?.num_batteries || 0,
      panel_brand: initialData?.panel_brand || "",
      panel_wattage: initialData?.panel_wattage || undefined,
      num_panels: initialData?.num_panels || undefined,
      mounting_type: initialData?.mounting_type || "",
      backup_load_notes: initialData?.backup_load_notes || "",
      technical_notes: initialData?.technical_notes || "",
    },
  });

  const watchAll = useWatch() as DesignFormData;
  const calc = calculateDesign(watchAll);

  const warnings = getDesignWarnings({
    systemType: watchAll.system_type || "hybrid",
    numPanels: watchAll.num_panels,
    panelWattage: watchAll.panel_wattage,
    inverterSizeKw: watchAll.inverter_size_kw,
    numBatteries: watchAll.num_batteries,
    batteryCapacityKwh: watchAll.battery_capacity_kwh,
    estMonthlyProduction: calc.estMonthly,
    siteSurveyId: null,
  });

  const handlePanelSelect = (id: string | null) => {
    if (!id) return;
    const equipment = panels.find((p) => p.id === id);
    if (equipment) {
      setValue("panel_brand", equipment.brand);
      setValue("panel_wattage", undefined);
      setValue("num_panels", undefined);
    }
  };

  const handleInverterSelect = (id: string | null) => {
    if (!id) return;
    const equipment = inverters.find((i) => i.id === id);
    if (equipment) {
      setValue("inverter_brand", equipment.brand);
      setValue("inverter_model", equipment.model);
      setValue("inverter_size_kw", undefined);
    }
  };

  const handleBatterySelect = (id: string | null) => {
    if (!id) return;
    const equipment = batteries.find((b) => b.id === id);
    if (equipment) {
      setValue("battery_brand", equipment.brand);
      setValue("battery_model", equipment.model);
      setValue("battery_capacity_kwh", undefined);
    }
  };

  const onSubmit = async (data: DesignFormData) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        lead_id: data.lead_id || null,
        customer_id: data.customer_id || null,
        site_survey_id: null,
        total_pv_kwp: calc.totalPvKwp,
        est_daily_production: calc.estDaily,
        est_monthly_production: calc.estMonthly,
        est_savings: calc.estSavings,
      };

      const action = mode === "edit" && initialData?.id
        ? updateSystemDesignAction(initialData.id, payload)
        : createSystemDesignAction(payload);

      const result = await action;

      if (result.success) {
        toast.success(mode === "edit" ? "Design updated" : "Design created");
        router.push(result.data?.id ? `/designs/${result.data.id}` : "/designs");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to save design");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl">
      {warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm font-medium text-yellow-800 mb-2">Design Warnings:</p>
          <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
            {warnings.map((w, i) => (
              <li key={i} className={w.severity === "error" ? "text-red-600 font-medium" : ""}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>System Type</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>System Type *</Label>
              <Select value={watchAll.system_type} onValueChange={(v) => v && setValue("system_type", v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {SYSTEM_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.system_type && <p className="text-sm text-red-500">{errors.system_type.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Lead (optional)</Label>
              <Select value={watchAll.lead_id || ""} onValueChange={(v) => setValue("lead_id", v === "__none__" || !v ? undefined : v)}>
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
              <Select value={watchAll.customer_id || ""} onValueChange={(v) => setValue("customer_id", v === "__none__" || !v ? undefined : v)}>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Inverter</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {inverters.length > 0 && (
            <div className="space-y-2">
              <Label>Select from Equipment Database</Label>
              <Select onValueChange={handleInverterSelect}>
                <SelectTrigger><SelectValue placeholder="Choose inverter..." /></SelectTrigger>
                <SelectContent>
                  {inverters.map((inv) => (
                    <SelectItem key={inv.id} value={inv.id}>
                      {inv.brand} {inv.model} {inv.size_rating ? `(${inv.size_rating})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Brand</Label>
              <Input {...register("inverter_brand")} placeholder="e.g. SunSynk" />
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input {...register("inverter_model")} placeholder="e.g. 5kW Hybrid" />
            </div>
            <div className="space-y-2">
              <Label>Size (kW)</Label>
              <Input type="number" step="0.1" {...register("inverter_size_kw")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Number of Inverters</Label>
            <Input type="number" {...register("num_inverters")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Battery Storage</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {batteries.length > 0 && (
            <div className="space-y-2">
              <Label>Select from Equipment Database</Label>
              <Select onValueChange={handleBatterySelect}>
                <SelectTrigger><SelectValue placeholder="Choose battery..." /></SelectTrigger>
                <SelectContent>
                  {batteries.map((bat) => (
                    <SelectItem key={bat.id} value={bat.id}>
                      {bat.brand} {bat.model} {bat.size_rating ? `(${bat.size_rating})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Brand</Label>
              <Input {...register("battery_brand")} placeholder="e.g. Freedom Won" />
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input {...register("battery_model")} placeholder="e.g. 5kWh LiTE" />
            </div>
            <div className="space-y-2">
              <Label>Capacity per unit (kWh)</Label>
              <Input type="number" step="0.1" {...register("battery_capacity_kwh")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Number of Batteries</Label>
            <Input type="number" {...register("num_batteries")} />
          </div>
          {calc.totalBatteryKwh && (
            <p className="text-sm text-muted-foreground">Total battery capacity: <span className="font-medium">{calc.totalBatteryKwh} kWh</span></p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Solar Panels</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {panels.length > 0 && (
            <div className="space-y-2">
              <Label>Select from Equipment Database</Label>
              <Select onValueChange={handlePanelSelect}>
                <SelectTrigger><SelectValue placeholder="Choose panel..." /></SelectTrigger>
                <SelectContent>
                  {panels.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.brand} {p.model} {p.size_rating ? `(${p.size_rating})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Brand</Label>
              <Input {...register("panel_brand")} placeholder="e.g. Canadian Solar" />
            </div>
            <div className="space-y-2">
              <Label>Wattage per panel</Label>
              <Input type="number" {...register("panel_wattage")} placeholder="e.g. 550" />
            </div>
            <div className="space-y-2">
              <Label>Number of Panels</Label>
              <Input type="number" {...register("num_panels")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Mounting Type</Label>
            <Input {...register("mounting_type")} placeholder="e.g. Roof mount" />
          </div>
          {calc.totalPvKwp && (
            <p className="text-sm text-muted-foreground">Total PV size: <span className="font-medium">{calc.totalPvKwp} kWp</span></p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Calculated Estimates</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-muted-foreground">Daily Production</p><p className="font-medium">{calc.estDaily ? `${calc.estDaily.toFixed(1)} kWh` : "—"}</p></div>
            <div><p className="text-muted-foreground">Monthly Production</p><p className="font-medium">{calc.estMonthly ? `${calc.estMonthly.toFixed(0)} kWh` : "—"}</p></div>
            <div><p className="text-muted-foreground">Est. Monthly Savings</p><p className="font-medium text-green-600">{calc.estSavings ? `R ${calc.estSavings.toFixed(0)}` : "—"}</p></div>
            <div><p className="text-muted-foreground">System Type</p><p className="font-medium capitalize">{watchAll.system_type?.replace("_", "-")}</p></div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">* Estimates based on {DEFAULT_SUN_HOURS} peak sun hours, {DEFAULT_SYSTEM_EFFICIENCY * 100}% efficiency, R{SOUTH_AFRICAN_TARIFF}/kWh tariff</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Backup Load Notes</Label>
            <Textarea rows={2} {...register("backup_load_notes")} />
          </div>
          <div className="space-y-2">
            <Label>Technical Notes</Label>
            <Textarea rows={2} {...register("technical_notes")} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : mode === "edit" ? "Update Design" : "Save Design"}</Button>
      </div>
    </form>
  );
}
