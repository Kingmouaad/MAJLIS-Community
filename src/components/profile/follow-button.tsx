"use client";

import { setFollow } from "@/actions/reactions";
import { useToggle } from "@/hooks/use-toggle";

export function FollowButton({
  handle,
  followed,
  size = "normal",
}: {
  handle: string;
  followed: boolean;
  size?: "normal" | "small";
}) {
  const { on, toggle } = useToggle({ on: followed, count: 0 }, (next) => setFollow(handle, next));
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={`Follow @${handle}`}
      className={`group border font-black max-md:min-h-11 ${size === "small" ? "px-3.5 py-1.5 text-xs" : "min-w-[120px] px-5 py-2 text-sm"} ${
        on ? "border-edge hover:border-accent hover:text-accent" : "border-accent bg-accent text-on-accent"
      }`}
    >
      {on ? (
        <>
          <span className="group-hover:hidden">Following</span>
          <span className="hidden group-hover:inline">Unfollow</span>
        </>
      ) : (
        "Follow"
      )}
    </button>
  );
}
