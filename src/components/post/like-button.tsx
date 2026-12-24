"use client";

import { useRef } from "react";
import { setLike } from "@/actions/reactions";
import { Icon } from "@/components/ui/icon";
import { gsap, motionAllowed, useGSAP } from "@/hooks/motion";
import { useToggle } from "@/hooks/use-toggle";
import { compactCount } from "@/lib/format";

export function LikeButton({
  postId,
  liked,
  count,
  iconSize = 18,
  showCount = true,
}: {
  postId: string;
  liked: boolean;
  count: number;
  iconSize?: number;
  showCount?: boolean;
}) {
  const heart = useRef<HTMLSpanElement>(null);
  const { contextSafe } = useGSAP({ scope: heart });
  const like = useToggle({ on: liked, count }, (on) => setLike(postId, on));

  function onClick() {
    // contextSafe: an animation started by a click is cleaned up on unmount like the others.
    contextSafe(() => {
      if (motionAllowed()) gsap.fromTo(heart.current, { scale: 0.7 }, { scale: 1, duration: 0.5, ease: "back.out(4)" });
    })();
    like.toggle();
  }

  return (
    <button
      type="button"
      aria-pressed={like.on}
      aria-label={`Like, ${like.count}`}
      title="Like"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 py-1.5 pr-2 hover:text-accent ${like.on ? "text-accent" : "text-muted"}`}
    >
      <span ref={heart} className="block">
        <Icon name="heart" size={iconSize} className={like.on ? "fill-current" : undefined} />
      </span>
      {showCount && <span className="text-[13px]">{compactCount(like.count)}</span>}
    </button>
  );
}
