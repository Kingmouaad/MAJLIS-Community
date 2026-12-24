"use client";

import { useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "@/hooks/motion";
import { compactCount } from "@/lib/format";

/** The server renders the real number. The count from zero is a flourish on top of it. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const element = ref.current!;
    if (!motionAllowed()) return;
    const counter = { value: 0 };
    gsap.to(counter, {
      value,
      duration: 0.7,
      ease: "power2.out",
      onUpdate: () => {
        element.textContent = compactCount(Math.round(counter.value));
      },
    });
    return () => {
      element.textContent = compactCount(value);
    };
  });

  return <span ref={ref}>{compactCount(value)}</span>;
}
