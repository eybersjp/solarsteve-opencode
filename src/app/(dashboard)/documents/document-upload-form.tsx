"use client";

import { useState, useCallback } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUpload } from "@/components/shared/file-upload";
import { DOCUMENT_TYPES } from "@/lib/constants";
import { validateFile, type DocumentUploadInput } from "@/lib/documents/validation";
import { uploadDocumentAction } from "./actions";
import { toast } from "sonner";
import { Upload, Loader2, FileText } from "lucide-react";

interface UploadFormOptions {
  customers: { id: string; name: string }[];
  projects: { id: string; title: string; project_number: string }[];
  quotes: { id: string; quote_number: string }[];
}

interface PreselectParams {
  entityType?: string;
  entityId?: string;
  customerId?: string;
  projectId?: string;
  quoteId?: string;
}

interface Props {
  options: UploadFormOptions;
  preselect?: PreselectParams;
}

function getInitialPreselect(options: UploadFormOptions, preselect?: PreselectParams) {
  if (!preselect) {
    return { entityType: "none" as const, customerId: "", projectId: "", quoteId: "" };
  }
  if (preselect.customerId && options.customers.some((c) => c.id === preselect.customerId)) {
    return { entityType: "customer" as const, customerId: preselect.customerId, projectId: "", quoteId: "" };
  }
  if (preselect.projectId && options.projects.some((p) => p.id === preselect.projectId)) {
    return { entityType: "project" as const, projectId: preselect.projectId, customerId: "", quoteId: "" };
  }
  if (preselect.quoteId && options.quotes.some((q) => q.id === preselect.quoteId)) {
    return { entityType: "quote" as const, quoteId: preselect.quoteId, customerId: "", projectId: "" };
  }
  return { entityType: "none" as const, customerId: "", projectId: "", quoteId: "" };
}

export function DocumentUploadForm({ options, preselect }: Props) {
  const router = useRouter();
  const initial = getInitialPreselect(options, preselect);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [entityType, setEntityType] = useState<string>(initial.entityType);
  const [customerId, setCustomerId] = useState(initial.customerId);
  const [projectId, setProjectId] = useState(initial.projectId);
  const [quoteId, setQuoteId] = useState(initial.quoteId);
  const [isCustomerVisible, setIsCustomerVisible] = useState(false);

  const handleFilesSelected = useCallback((files: File[]) => {
    if (files.length > 0) {
      const selected = files[0];
      const validation = validateFile(selected);
      if (!validation.valid) {
        toast.error(validation.error || "Invalid file");
        return;
      }
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ""));
      }
    }
  }, [title]);

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!documentType) {
      toast.error("Please select a document type");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const result = await uploadDocumentAction(
      {
        document_type: documentType as DocumentUploadInput["document_type"],
        title: title.trim(),
        description: description.trim() || undefined,
        customer_id: customerId || null,
        project_id: projectId || null,
        quote_id: quoteId || null,
        is_customer_visible: isCustomerVisible,
      },
      formData
    );

    setLoading(false);

    if (result.success) {
      toast.success("Document uploaded successfully");
      router.push("/documents");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to upload document");
    }
  };

  const fileSize = file ? (file.size / 1024 / 1024).toFixed(2) : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Document</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>File</Label>
            {file ? (
              <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/50">
                <FileText className="h-8 w-8 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{fileSize} MB</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFile(null)}
                >
                  Change
                </Button>
              </div>
            ) : (
              <FileUpload
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.csv,.txt"
                onFilesSelected={handleFilesSelected}
              />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Document title"
            />
          </div>

          <div className="space-y-2">
            <Label>Document Type *</Label>
            <Select value={documentType} onValueChange={(v) => setDocumentType(v || "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Link to</Label>
            <Select value={entityType} onValueChange={(v) => { setEntityType(v || "none"); setCustomerId(""); setProjectId(""); setQuoteId(""); }}>
              <SelectTrigger>
                <SelectValue placeholder="None (general document)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (general document)</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="project">Project</SelectItem>
                <SelectItem value="quote">Quote</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {entityType === "customer" && options.customers.length > 0 && (
            <div className="space-y-2">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={(v) => setCustomerId(v || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {options.customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {entityType === "project" && options.projects.length > 0 && (
            <div className="space-y-2">
              <Label>Project</Label>
              <Select value={projectId} onValueChange={(v) => setProjectId(v || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  {options.projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.project_number} — {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {entityType === "quote" && options.quotes.length > 0 && (
            <div className="space-y-2">
              <Label>Quote</Label>
              <Select value={quoteId} onValueChange={(v) => setQuoteId(v || "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select quote" />
                </SelectTrigger>
                <SelectContent>
                  {options.quotes.map((q) => (
                    <SelectItem key={q.id} value={q.id}>
                      {q.quote_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="is_customer_visible"
              checked={isCustomerVisible}
              onCheckedChange={(checked) => setIsCustomerVisible(checked === true)}
            />
            <Label htmlFor="is_customer_visible" className="text-sm font-normal">
              Visible to customer in portal
            </Label>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleSubmit}
              disabled={loading || !file}
              className="flex-1"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              {loading ? "Uploading..." : "Upload Document"}
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push("/documents")}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
