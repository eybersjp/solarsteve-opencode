"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateLeadStatusAction, convertLeadToCustomerAction } from "@/app/(dashboard)/leads/actions";
import { getNextValidStatuses } from "@/lib/validations/lead-status";
import { LEAD_STATUSES } from "@/lib/constants";
import type { LeadStatus } from "@/types/database";
import Link from "next/link";

function getStatusInfo(value: string) {
  const status = LEAD_STATUSES.find((s) => s.value === value);
  return { label: status?.label || value, color: status?.color };
}

interface LeadStatusActionsProps {
  leadId: string;
  currentStatus: LeadStatus;
  customerId: string | null;
}

export function LeadStatusActions({ leadId, currentStatus, customerId }: LeadStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextStatuses = getNextValidStatuses(currentStatus);

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      const result = await updateLeadStatusAction(leadId, status);
      if (result.success) {
        router.refresh();
      }
    });
  };

  const handleConvertToCustomer = () => {
    startTransition(async () => {
      const result = await convertLeadToCustomerAction(leadId);
      if (result.success && result.data) {
        router.push(`/customers/${result.data.id}`);
      }
    });
  };

  return (
    <div className="space-y-2">
      {nextStatuses
        .filter((s) => s !== "won" && s !== "lost")
        .map((status) => (
          <button
            key={status}
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange(status)}
            className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium disabled:opacity-50"
          >
            Move to {getStatusInfo(status).label}
          </button>
        ))}
      {nextStatuses.includes("won") && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("won")}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
        >
          Mark as Won
        </button>
      )}
      {nextStatuses.includes("lost") && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("lost")}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50"
        >
          Mark as Lost
        </button>
      )}
      {currentStatus === "won" && !customerId && (
        <button
          type="button"
          disabled={isPending}
          onClick={handleConvertToCustomer}
          className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium disabled:opacity-50"
        >
          Convert to Customer
        </button>
      )}
      <Link
        href={`/leads/${leadId}/edit`}
        className="block w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium text-center"
      >
        Edit Lead
      </Link>
    </div>
  );
}
