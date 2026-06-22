"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateQuoteStatusAction,
  convertQuoteToProjectAction,
} from "@/app/(dashboard)/quotes/actions";
import { getNextValidQuoteStatuses } from "@/lib/quotes/status";
import type { QuoteStatus } from "@/types/database";
import Link from "next/link";

interface QuoteStatusActionsProps {
  quoteId: string;
  currentStatus: QuoteStatus;
  projectId: string | null;
}

export function QuoteStatusActions({
  quoteId,
  currentStatus,
  projectId,
}: QuoteStatusActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const nextStatuses = getNextValidQuoteStatuses(currentStatus);

  const handleStatusChange = (status: string) => {
    startTransition(async () => {
      const result = await updateQuoteStatusAction(quoteId, status);
      if (result.success) {
        router.refresh();
      }
    });
  };

  const handleConvertToProject = () => {
    startTransition(async () => {
      const result = await convertQuoteToProjectAction(quoteId);
      if (result.success && result.data) {
        router.push(`/projects/${result.data.id}`);
      }
    });
  };

  return (
    <div className="space-y-2">
      {currentStatus === "draft" && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("sent")}
          className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium disabled:opacity-50"
        >
          Send Quote
        </button>
      )}
      {nextStatuses.includes("viewed") && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleStatusChange("viewed")}
          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium disabled:opacity-50"
        >
          Mark as Viewed
        </button>
      )}
      {(currentStatus === "sent" || currentStatus === "viewed") && (
        <>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange("accepted")}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium disabled:opacity-50"
          >
            Mark as Accepted
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange("rejected")}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50"
          >
            Mark as Rejected
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange("expired")}
            className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium disabled:opacity-50"
          >
            Mark as Expired
          </button>
        </>
      )}
      {currentStatus === "accepted" && !projectId && (
        <button
          type="button"
          disabled={isPending}
          onClick={handleConvertToProject}
          className="w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium disabled:opacity-50"
        >
          Convert to Project
        </button>
      )}
      {projectId && (
        <Link
          href={`/projects/${projectId}`}
          className="block w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm font-medium text-center"
        >
          View Project
        </Link>
      )}
      {currentStatus === "draft" && (
        <Link
          href={`/quotes/${quoteId}/edit`}
          className="block w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium text-center"
        >
          Edit Quote
        </Link>
      )}
    </div>
  );
}
