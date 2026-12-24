"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const ToastContext = createContext<(message: string) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string } | null>(null);
  // A new object each time, so the same message twice restarts the timer.
  const show = useCallback((message: string) => setToast({ message }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-36 z-50 flex justify-center md:bottom-20">
        {toast && (
          <p className="animate-toast bg-ink px-5 py-2.5 text-[13px] font-black text-bg shadow-pop">{toast.message}</p>
        )}
      </div>
    </ToastContext>
  );
}
