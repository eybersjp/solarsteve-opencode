"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { assignTicketAction } from "@/app/(dashboard)/support/actions";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface TicketAssignmentProps {
  ticketId: string;
  currentAssignee: string | null;
  assigneeName: string | null;
}

interface Member {
  id: string;
  full_name: string;
}

export function TicketAssignment({ ticketId, currentAssignee, assigneeName }: TicketAssignmentProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedUserId, setSelectedUserId] = useState(currentAssignee || "");

  useEffect(() => {
    async function loadMembers() {
      const supabase = await createClient();
      const { data: membersData } = await supabase
        .from("company_members")
        .select("user_id")
        .eq("is_active", true);

      if (!membersData) return;

      const userIds = membersData.map((m: { user_id: string }) => m.user_id);
      const { data: users } = await supabase
        .from("users")
        .select("id, full_name")
        .in("id", userIds);

      if (users) {
        setMembers(users as Member[]);
      }
    }
    loadMembers();
  }, []);

  const handleAssign = async () => {
    if (!selectedUserId) {
      toast.error("Please select a team member");
      return;
    }

    setLoading(true);
    const result = await assignTicketAction(ticketId, selectedUserId);
    setLoading(false);

    if (result.success) {
      toast.success("Ticket assigned");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to assign ticket");
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Assignment</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Select value={selectedUserId} onValueChange={(v) => setSelectedUserId(v || "")}>
            <SelectTrigger>
              <SelectValue placeholder={currentAssignee ? assigneeName || "Select member" : "Unassigned"} />
            </SelectTrigger>
            <SelectContent>
              {members.map((m) => (
                <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={handleAssign}
          disabled={loading || selectedUserId === currentAssignee}
          className="w-full"
        >
          {loading ? "Assigning..." : "Assign"}
        </Button>
      </CardContent>
    </Card>
  );
}
