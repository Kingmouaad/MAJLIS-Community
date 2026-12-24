"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useEntrance } from "@/hooks/motion";

export type AuthField = {
  name: string;
  label: string;
  type?: string;
  autoComplete: string;
  minLength?: number;
  hint?: string;
};

type Problem = { message?: string; status: number };

/** The form both auth pages share. Each page brings its fields and says how to submit them. */
export function AuthForm({
  title,
  fields,
  action,
  submit,
  children,
}: {
  title: string;
  fields: AuthField[];
  action: string;
  submit: (values: Record<string, string>) => Promise<{ error: Problem | null }>;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  useEntrance(ref);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setError(null);
    startTransition(async () => {
      try {
        const { error } = await submit(values);
        if (!error) return router.replace("/");
        setError(
          error.status === 429
            ? "Too many tries. Wait a moment, then try again."
            : (error.message ?? "Something went wrong. Try again."),
        );
      } catch {
        setError("Could not reach the server. Check your connection.");
      }
    });
  }

  return (
    // method="post" matters only before the script loads: it keeps the password out of the URL.
    <form ref={ref} method="post" onSubmit={onSubmit} className="w-full max-w-sm">
      <h2 data-enter className="text-[32px]">{title}</h2>
      {fields.map(({ label, hint, ...input }) => (
        <div key={input.name} data-enter className="mt-4">
          <label htmlFor={input.name} className="mb-1.5 block text-xs text-muted">{label}</label>
          <input
            id={input.name}
            required
            aria-describedby={hint && `${input.name}-hint`}
            className="input min-h-11"
            {...input}
          />
          {hint && <p id={`${input.name}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
      ))}
      {error && <p role="alert" className="mt-4 border-l-3 border-accent bg-tint px-3 py-2 text-sm">{error}</p>}
      <button data-enter disabled={busy} className="btn btn-primary mt-6 w-full py-3 text-[15px]">
        {busy ? "One moment…" : action}
      </button>
      <div data-enter className="mt-5 text-sm text-muted">{children}</div>
    </form>
  );
}
