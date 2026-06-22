"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addTicketReplyAction } from "@/app/(dashboard)/support/actions";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface TicketReplyFormProps {
  ticketId: string;
  visibility: "internal" | "customer";
}

export function TicketReplyForm({ ticketId, visibility }: TicketReplyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");

  const onSubmit = async () => {
    if (!body.trim()) { toast.error("Please write a reply"); return; }

    setLoading(true);
    const result = await addTicketReplyAction({
      ticket_id: ticketId,
      body: body.trim(),
      visibility,
    });
    setLoading(false);

    if (result.success) {
      toast.success(visibility === "internal" ? "Internal note added" : "Reply sent");
      setBody("");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to add reply");
    }
  };

  return (
    <div className="space-y-3">
      <Textarea
        rows={3}
        placeholder={visibility === "internal" ? "Add internal note..." : "Type customer reply..."}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={loading}
      />
      <div className="flex justify-end">
        <Button onClick={onSubmit} disabled={loading} size="sm">
          {loading ? "Sending..." : visibility === "internal" ? "Add Note" : "Send Reply"}
        </Button>
      </div>
    </div>
  );
}
