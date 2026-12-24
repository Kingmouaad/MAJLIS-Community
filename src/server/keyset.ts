import "server-only";
import { decodeCursor } from "@/lib/pagination";

/** "Start right after this row", for lists ordered by createdAt, then id. Newest first. */
export function olderThan(cursor: string | null) {
  const last = cursor && decodeCursor(cursor);
  if (!last) return {};
  return {
    // The first line lets Postgres jump into the index; the OR settles rows with equal times.
    createdAt: { lte: last.createdAt },
    OR: [
      { createdAt: { lt: last.createdAt } },
      { createdAt: last.createdAt, id: { lt: last.id } },
    ],
  };
}

/** The same for lists that read oldest first. */
export function newerThan(cursor: string | null) {
  const last = cursor && decodeCursor(cursor);
  if (!last) return {};
  return {
    createdAt: { gte: last.createdAt },
    OR: [
      { createdAt: { gt: last.createdAt } },
      { createdAt: last.createdAt, id: { gt: last.id } },
    ],
  };
}
