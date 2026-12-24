import type { Result } from "@/lib/types";

export const ok: Result = { ok: true, data: null };
export const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });
