"use client";

import { useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "@/hooks/motion";

/**
 * The browser's own <dialog>: it traps focus, closes on Escape, makes the page behind
 * inert and gives focus back at the end. Render it to open it, stop rendering it to close.
 */
export function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useGSAP(
    () => {
      const dialog = ref.current!;
      if (!dialog.open) dialog.showModal();
      if (!motionAllowed()) return;
      // A sheet from the bottom on phones, a small rise on larger screens.
      const phone = window.matchMedia("(max-width: 767px)").matches;
      gsap.from(dialog, {
        y: phone ? dialog.offsetHeight : 12,
        opacity: phone ? 1 : 0,
        duration: phone ? 0.3 : 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: ref },
  );

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The backdrop belongs to the dialog element; the content sits in the div below.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto border-2 border-line bg-bg text-ink shadow-pop backdrop:bg-black/55 md:mb-auto md:w-[min(560px,94vw)]"
    >
      <div>{children}</div>
    </dialog>
  );
}
