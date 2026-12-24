"use client";

import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";

export function ShareButton({ postId, iconSize = 18 }: { postId: string; iconSize?: number }) {
  const toast = useToast();
  async function share() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
      toast("Link copied to clipboard");
    } catch {
      toast("Your browser blocked copying the link");
    }
  }
  return (
    <button type="button" aria-label="Copy link" title="Share" onClick={share} className="px-2 py-1.5 text-muted hover:text-accent">
      <Icon name="share" size={iconSize} />
    </button>
  );
}
