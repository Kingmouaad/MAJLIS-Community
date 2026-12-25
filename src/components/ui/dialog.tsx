"use client";

import { useRef } from "react";
import { gsap, motionAllowed, useGSAP } from "@/hooks/motion";

/**
 * The browser's own <dialog>: it traps focus, closes on Escape, makes the page behind
 * inert and gives focus back at the end. Render it to open it, stop rendering it to close.
 * Mark the element that should get focus first with `data-autofocus`.
 */
export function Dialog({
  label,
  onClose,
  className = "",
  children,
}: {
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useGSAP(
    () => {
      const dialog = ref.current!;
      dialog.showModal();
      // React's autoFocus runs before the dialog is open, so it cannot be used here.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      // Closing, not just removing, is what hands focus back to the button that opened it.
      const close = () => dialog.close();
      if (!motionAllowed()) return close;
      // A sheet from the bottom on phones, a small rise on larger screens.
      const phone = window.matchMedia("(max-width: 767px)").matches;
      gsap.from(dialog, {
        y: phone ? dialog.offsetHeight : 12,
        opacity: phone ? 1 : 0,
        duration: phone ? 0.3 : 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      return close;
    },
    { scope: ref },
  );

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        // Closing the file picker sends a "cancel" too, and that one bubbles up to here.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      // The backdrop belongs to the dialog element; the content sits in the div below.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto border-2 border-line bg-bg text-ink shadow-pop backdrop:bg-black/55 md:mb-auto md:w-[min(560px,94vw)] ${className}`}
    >
      <div>{children}</div>
    </dialog>
  );
}
