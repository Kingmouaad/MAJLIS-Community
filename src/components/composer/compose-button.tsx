"use client";

import { useOpenComposer } from "./composer-context";

export function ComposeButton({
  className,
  label,
  children,
}: {
  className: string;
  label?: string;
  children: React.ReactNode;
}) {
  const open = useOpenComposer();
  return (
    <button type="button" aria-label={label} onClick={open} className={className}>
      {children}
    </button>
  );
}
