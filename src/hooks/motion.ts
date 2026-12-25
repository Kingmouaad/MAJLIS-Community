"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

export const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lets each `[data-enter]` element inside `scope` rise into place once, in a stagger.
 * Run it again when `count` grows and only the new elements move.
 *
 * It starts from 40% opacity, never 0: the content is real HTML from the server and must
 * stay readable if a script fails or the tab is in the background.
 */
export function useEntrance(scope: RefObject<HTMLElement | null>, count = 0) {
  useGSAP(
    () => {
      const fresh = gsap.utils
        .toArray<HTMLElement>("[data-enter]", scope.current)
        .filter((element) => element.dataset.enter !== "done");
      for (const element of fresh) element.dataset.enter = "done";
      if (fresh.length === 0 || !motionAllowed()) return;
      gsap.from(fresh, {
        y: 14,
        opacity: 0.4,
        duration: 0.45,
        ease: "power2.out",
        stagger: { amount: Math.min(0.4, fresh.length * 0.05) }, // a long list must not keep you waiting
        clearProps: "transform,opacity",
      });
    },
    { scope, dependencies: [count] },
  );
}
