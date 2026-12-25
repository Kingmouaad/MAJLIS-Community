import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeCursor, encodeCursor, mergeFirstPage, toPage } from "./pagination.ts";

const row = (id: string, minute: number) => ({ id, createdAt: new Date(Date.UTC(2026, 0, 1, 0, minute)) });
const ids = (page: { items: { id: string }[] }) => page.items.map((item) => item.id).join("");

test("a cursor survives the round trip and rejects anything else", () => {
  const last = row("0197-ab", 5);
  assert.deepEqual(decodeCursor(encodeCursor(last)), last);
  for (const bad of ["", "abc", "12_", "1_a b", "1_a' OR 1=1"]) assert.equal(decodeCursor(bad), null);
});

test("toPage uses the extra row only as a sign that more exists", () => {
  const rows = [row("c", 3), row("b", 2), row("a", 1)];
  assert.deepEqual(toPage(rows, 3), { items: rows, nextCursor: null });
  assert.deepEqual(toPage(rows, 2), { items: rows.slice(0, 2), nextCursor: encodeCursor(rows[1]) });
});

test("mergeFirstPage adds new rows, drops deleted ones and keeps later pages", () => {
  const loaded = { items: [row("e", 5), row("d", 4), row("c", 3), row("b", 2)], nextCursor: "after-b" };
  // "f" is new, "d" was deleted, so the fresh first page of three is f, e, c.
  const first = { items: [row("f", 6), row("e", 5), row("c", 3)], nextCursor: "after-c" };
  const merged = mergeFirstPage(first, loaded);
  assert.equal(ids(merged), "fecb");
  assert.equal(merged.nextCursor, "after-b");
});

test("mergeFirstPage keeps rows that the new ones pushed off page one", () => {
  const loaded = { items: [row("c", 3), row("b", 2)], nextCursor: "after-b" };
  const first = { items: [row("d", 4), row("c", 3)], nextCursor: "after-c" };
  assert.equal(ids(mergeFirstPage(first, loaded)), "dcb");
});

test("a repost is placed by when it reached you, not by when it was written", () => {
  const passedOn = { ...row("a", 1), reachedAt: row("a", 9).createdAt };
  const rows = [passedOn, row("d", 4), row("c", 3)];
  assert.equal(toPage(rows, 1).nextCursor, encodeCursor(row("a", 9)));
  const merged = mergeFirstPage({ items: [row("e", 10), passedOn], nextCursor: "after-a" }, { items: rows, nextCursor: null });
  assert.equal(ids(merged), "eadc");
});

test("rows with the same time are ordered by id", () => {
  const loaded = { items: [row("c", 1), row("b", 1), row("a", 1)], nextCursor: null };
  const first = { items: [row("c", 1), row("b", 1)], nextCursor: "after-b" };
  assert.equal(ids(mergeFirstPage(first, loaded)), "cba");
});
