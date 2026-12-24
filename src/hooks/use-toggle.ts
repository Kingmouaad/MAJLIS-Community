"use client";

import { unstable_rethrow } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import type { Result } from "@/lib/types";

type Toggle = { on: boolean; count: number };

/**
 * A button that reacts at once and is confirmed later: like, repost, follow.
 * `useOptimistic` shows `next` while the action runs, then falls back to `saved`.
 * `saved` only moves on success, so a failure rolls the button back by itself.
 */
export function useToggle(fromServer: Toggle, save: (on: boolean) => Promise<Result>, onSaved?: (on: boolean) => void) {
  const toast = useToast();
  const [saved, setSaved] = useState(fromServer);
  const [seen, setSeen] = useState(fromServer);
  const [shown, setShown] = useOptimistic(saved);
  const [, startTransition] = useTransition();

  // The page was refreshed with newer numbers: they win.
  if (seen.on !== fromServer.on || seen.count !== fromServer.count) {
    setSeen(fromServer);
    setSaved(fromServer);
  }

  function toggle() {
    const next = { on: !shown.on, count: shown.count + (shown.on ? -1 : 1) };
    startTransition(async () => {
      setShown(next);
      try {
        const result = await save(next.on);
        if (!result.ok) return toast(result.error);
        startTransition(() => setSaved(next));
        onSaved?.(next.on);
      } catch (error) {
        unstable_rethrow(error); // a redirect to sign-in is not a failure
        toast("That did not go through. Try again.");
      }
    });
  }

  return { ...shown, toggle };
}
