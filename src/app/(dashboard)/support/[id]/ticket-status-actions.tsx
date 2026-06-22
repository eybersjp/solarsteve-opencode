"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateTicketStatusAction } from "@/app/(dashboard)/support/actions";
import { canTransitionTicketStatus, getValidNextStatuses, getStatusLabel } from "@/lib/support/status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { TicketStatus } from "@/types/database";

interface TicketStatusActionsProps {
  ticketId: string;
  currentStatus: string;
}

export function TicketStatusActions({ ticketId, currentStatus }: TicketStatusActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [resolution, setResolution] = useState("");
  const [showResolution, setShowResolution] = useState(false);

  const status = currentStatus as TicketStatus;
  const nextStatuses = getValidNextStatuses(status);

  const handleStatusChange = async (newStatus: string) => {
    if (!canTransitionTicketStatus(status, newStatus as TicketStatus)) {
      toast.error("Invalid status transition");
      return;
    }

    if (newStatus === "resolved" && !resolution.trim()) {
      setShowResolution(true);
      return;
    }

    setLoading(true);
    const result = await updateTicketStatusAction(
      ticketId,
      newStatus,
      newStatus === "resolved" ? resolution.trim() || undefined : undefined
    );
    setLoading(false);

    if (result.success) {
      toast.success("Status updated");
      setResolution("");
      setShowResolution(false);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to update status");
    }
  };

  if (nextStatuses.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader><CardTitle>Status Actions</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {showResolution && (
          <div className="space-y-2 mb-3">
            <Textarea
              rows={3}
              placeholder="Describe the resolution..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleStatusChange("resolved")}
                disabled={loading}
              >
                {loading ? "Updating..." : "Confirm Resolution"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowResolution(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        {!showResolution && nextStatuses.map((nextStatus) => (
          <Button
            key={nextStatus}
            onClick={() => handleStatusChange(nextStatus)}
            disabled={loading}
            className="w-full justify-start"
            variant={nextStatus === "closed" ? "outline" : "default"}
          >
            {loading ? "Updating..." : `Set as ${getStatusLabel(nextStatus)}`}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
