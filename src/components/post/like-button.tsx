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
  const rays = useRef<SVGSVGElement>(null);
  const { contextSafe } = useGSAP({ scope: heart });
  const like = useToggle({ on: liked, count }, (on) => setLike(postId, on));

  function onClick() {
    // contextSafe: an animation started by a click is cleaned up on unmount like the others.
    contextSafe(() => {
      if (!motionAllowed()) return;
      gsap.fromTo("svg:first-child", { scale: 0.7 }, { scale: 1, duration: 0.5, ease: "back.out(4)" });
      if (like.on) return;
      // The star from the logo opens around the heart.
      gsap.fromTo(rays.current, { scale: 0.35, opacity: 1, rotation: -45 }, { scale: 1.15, opacity: 0, rotation: 0, duration: 0.8, ease: "power3.out" });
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
      className={`tap px-2 ${like.on ? "text-accent" : ""}`}
    >
      <span ref={heart} className="relative block">
        <Icon name="heart" size={iconSize} className={like.on ? "fill-current" : undefined} />
        <svg ref={rays} aria-hidden viewBox="-50 -50 100 100" className="pointer-events-none absolute -inset-4 size-[calc(100%+32px)] fill-lamp opacity-0">
          {Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M-6-47h12l-6 15Z" />)}
        </svg>
      </span>
      {showCount && <span className="text-[13px]">{compactCount(like.count)}</span>}
    </button>
  );
}
