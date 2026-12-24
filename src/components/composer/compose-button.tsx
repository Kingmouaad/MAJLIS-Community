"use client";

import { usePathname } from "next/navigation";
import { useOpenComposer } from "./composer-context";

export function ComposeButton({
  className,
  label,
  hideOnThreads = false,
  children,
}: {
  className: string;
  label?: string;
  /** The floating button would cover the reply bar there. */
  hideOnThreads?: boolean;
  children: React.ReactNode;
}) {
  const open = useOpenComposer();
  const pathname = usePathname();
  if (hideOnThreads && pathname.startsWith("/post/")) return null;
  return (
    <button type="button" aria-label={label} onClick={open} className={className}>
      {children}
    </button>
  );
}
