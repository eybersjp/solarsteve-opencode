"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { acceptPortalQuoteAction } from "./actions";
import { toast } from "sonner";

interface Props {
  quoteId: string;
}

export function AcceptQuoteButton({ quoteId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    if (
      !confirm(
        "By accepting this quote, you agree to the terms and conditions. Continue?"
      )
    )
      return;

    setLoading(true);
    const result = await acceptPortalQuoteAction(quoteId);
    setLoading(false);

    if (result.success) {
      toast.success("Quote accepted successfully");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to accept quote");
    }
  };

  return (
    <Button
      onClick={handleAccept}
      disabled={loading}
      className="w-full"
      size="lg"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <Check className="h-4 w-4 mr-2" />
      )}
      {loading ? "Accepting..." : "Accept Quote"}
    </Button>
  );
}
