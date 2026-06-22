"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addPortalTicketReplyAction } from "@/app/(portal)/portal/tickets/actions";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PortalTicketReplyFormProps {
  ticketId: string;
}

export function PortalTicketReplyForm({ ticketId }: PortalTicketReplyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");

  const onSubmit = async () => {
    if (!body.trim()) { toast.error("Please write a reply"); return; }

    setLoading(true);
    const result = await addPortalTicketReplyAction({
      ticket_id: ticketId,
      body: body.trim(),
    });
    setLoading(false);

    if (result.success) {
      toast.success("Reply sent");
      setBody("");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to send reply");
    }
  };

  return (
    <div className="space-y-3">
      <Textarea
        rows={3}
        placeholder="Type your reply..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={loading}
      />
      <div className="flex justify-end">
        <Button onClick={onSubmit} disabled={loading}>
          {loading ? "Sending..." : "Send Reply"}
        </Button>
      </div>
    </div>
  );
}
