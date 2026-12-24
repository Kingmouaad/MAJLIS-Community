"use client";

import { setRepost } from "@/actions/reactions";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { useToggle } from "@/hooks/use-toggle";
import { compactCount } from "@/lib/format";

export function RepostButton({
  postId,
  reposted,
  count,
  iconSize = 18,
  showCount = true,
}: {
  postId: string;
  reposted: boolean;
  count: number;
  iconSize?: number;
  showCount?: boolean;
}) {
  const toast = useToast();
  const repost = useToggle(
    { on: reposted, count },
    (on) => setRepost(postId, on),
    (on) => toast(on ? "Reposted" : "Repost removed"),
  );
  return (
    <button
      type="button"
      aria-pressed={repost.on}
      aria-label={`Repost, ${repost.count}`}
      title="Repost"
      onClick={repost.toggle}
      className={`inline-flex items-center gap-1.5 px-2 py-1.5 hover:text-accent ${repost.on ? "text-accent" : "text-muted"}`}
    >
      <Icon name="repost" size={iconSize} />
      {showCount && <span className="text-[13px]">{compactCount(repost.count)}</span>}
    </button>
  );
}
