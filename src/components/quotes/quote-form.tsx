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
import { createQuoteAction } from "@/app/(dashboard)/quotes/actions";
import { toast } from "sonner";
import type { QuoteFormOptions } from "@/lib/data/quotes";

interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
}

interface QuoteFormProps {
  formOptions?: QuoteFormOptions;
  initialData?: {
    lead_id?: string;
    customer_id?: string;
    design_id?: string;
  };
}

export function QuoteForm({ formOptions, initialData }: QuoteFormProps) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<LineItem[]>([
    { description: "", quantity: 1, unit_price: 0 },
  ]);
  const [customerId, setCustomerId] = useState(initialData?.customer_id || "");
  const [leadId, setLeadId] = useState(initialData?.lead_id || "");
  const [designId, setDesignId] = useState(initialData?.design_id || "");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [validityDate, setValidityDate] = useState("");
  const [notes, setNotes] = useState("");
  const router = useRouter();

  const addItem = () =>
    setItems([...items, { description: "", quantity: 1, unit_price: 0 }]);

  const updateItem = (
    index: number,
    field: keyof LineItem,
    value: string | number
  ) => {
    setItems(
      items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );
  const vat = Math.round(subtotal * 0.15 * 100) / 100;
  const total = subtotal + vat;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency: "ZAR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  const onSubmit = async () => {
    const validItems = items.filter((i) => i.description.trim());
    if (validItems.length === 0) {
      toast.error("Add at least one item with a description");
      return;
    }

    if (!customerId && !leadId) {
      toast.error("Select at least one of customer or lead");
      return;
    }

    setLoading(true);
    const result = await createQuoteAction({
      items: validItems.map((i) => ({
        description: i.description,
        quantity: i.quantity,
        unit_price: i.unit_price,
      })),
      customer_id: customerId || undefined,
      lead_id: leadId || undefined,
      design_id: designId || undefined,
      payment_terms: paymentTerms || undefined,
      validity_date: validityDate || undefined,
      notes: notes || undefined,
    });
    setLoading(false);

    if (result.success) {
      toast.success("Quote created successfully");
      router.push("/quotes");
    } else {
      toast.error(result.error || "Failed to create quote");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Customer & Design</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <Label>System Design</Label>
            <Select value={designId} onValueChange={(value) => value && setDesignId(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select design..." />
              </SelectTrigger>
              <SelectContent>
                {(formOptions?.designs || []).map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quote Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-5 space-y-1">
                {index === 0 && <Label>Description</Label>}
                <Input
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) =>
                    updateItem(index, "description", e.target.value)
                  }
                />
              </div>
              <div className="col-span-2 space-y-1">
                {index === 0 && <Label>Qty</Label>}
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "quantity",
                      parseInt(e.target.value) || 0
                    )
                  }
                />
              </div>
              <div className="col-span-3 space-y-1">
                {index === 0 && <Label>Unit Price (R)</Label>}
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unit_price}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "unit_price",
                      parseFloat(e.target.value) || 0
                    )
                  }
                />
              </div>
              <div className="col-span-2 space-y-1">
                {index === 0 && <Label>Total</Label>}
                <div className="h-9 px-3 flex items-center border rounded-md bg-muted text-sm">
                  {formatCurrency(item.quantity * item.unit_price)}
                </div>
              </div>
              {items.length > 1 && (
                <div className="col-span-12 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(index)}
                  >
                    Remove
                  </Button>
                </div>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            Add Item
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>VAT (15%)</span>
                <span>{formatCurrency(vat)}</span>
              </div>
              <div className="flex justify-between font-bold border-t pt-2">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Terms & Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Payment Terms</Label>
            <Textarea
              rows={2}
              placeholder="e.g. 50% deposit, 50% on completion"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valid Until</Label>
              <Input
                type="date"
                value={validityDate}
                onChange={(e) => setValidityDate(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              rows={2}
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
          {loading ? "Saving..." : "Create Quote"}
        </Button>
      </div>
    </div>
  );
}
