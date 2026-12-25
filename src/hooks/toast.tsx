"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Mark } from "@/components/ui/mark";

/** `seated` adds the logo with someone taking the open seat: for the moment you speak up. */
type Toast = { message: string; seated?: boolean };

const ToastContext = createContext<(message: string, seated?: boolean) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  // A new object each time, so the same message twice restarts the timer.
  const show = useCallback((message: string, seated?: boolean) => setToast({ message, seated }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.seated ? 3500 : 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-36 z-50 flex justify-center md:bottom-20">
        {toast && (
          <p className="flex animate-toast items-center gap-3 bg-ink px-5 py-2.5 text-[13px] font-black text-bg shadow-pop">
            {toast.seated && <Mark filled className="size-9 [--seat:var(--lamp)]" />}
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
