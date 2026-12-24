"use client";

import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { markAllRead } from "@/actions/notifications";
import { useToast } from "@/components/ui/toast";

export function MarkAllRead() {
  const toast = useToast();
  const [busy, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="btn btn-ghost"
      disabled={busy}
      onClick={() =>
        startTransition(async () => {
          try {
            await markAllRead();
          } catch (error) {
            unstable_rethrow(error);
            toast("That did not go through. Try again.");
          }
        })
      }
    >
      Mark all read
    </button>
  );
}
