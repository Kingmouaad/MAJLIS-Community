import type { Page } from "./types.ts";

/** `reachedAt` is set when a list is sorted by something else than the time of writing. */
type Position = { id: string; createdAt: Date; reachedAt?: Date };

const when = (row: Position) => row.reachedAt ?? row.createdAt;

/** A cursor names the last row seen: its time, then its id to break ties. */
export function encodeCursor(row: Position): string {
  return `${when(row).getTime()}_${row.id}`;
}

export function decodeCursor(cursor: string): Position | null {
  const match = /^(\d{1,15})_([\w-]{1,64})$/.exec(cursor);
  return match ? { createdAt: new Date(Number(match[1])), id: match[2] } : null;
}

/** Ask the database for `size + 1` rows: the extra one only tells us whether there is more. */
export function toPage<T extends Position>(rows: T[], size: number): Page<T> {
  const items = rows.slice(0, size);
  return { items, nextCursor: rows.length > size ? encodeCursor(items[size - 1]) : null };
}

const isAfter = (a: Position, b: Position) =>
  when(a).getTime() < when(b).getTime() || (when(a).getTime() === when(b).getTime() && a.id < b.id);

/**
 * The server sent page one again while the reader already had more pages open.
 * Take the fresh page, then keep only the loaded rows that come after it. A loaded
 * row that belongs inside the fresh page but is missing from it was deleted.
 *
 * Simple on purpose: if more than a whole page of new posts arrives at once, the rows between
 * the two parts are skipped until a reload. Refetch every open page if that matters.
 */
export function mergeFirstPage<T extends Position>(first: Page<T>, loaded: Page<T>): Page<T> {
  const last = first.items.at(-1);
  if (!first.nextCursor || !last) return first;
  const older = loaded.items.filter((item) => isAfter(item, last));
  return older.length > 0
    ? { items: [...first.items, ...older], nextCursor: loaded.nextCursor }
    : first;
}
