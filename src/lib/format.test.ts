import assert from "node:assert/strict";
import { test } from "node:test";
import { compactCount, shortTime } from "./format.ts";

test("compactCount never rounds up past the real number", () => {
  assert.deepEqual([0, 999, 1000, 1840, 9999, 12_400].map(compactCount), ["0", "999", "1k", "1.8k", "9.9k", "12k"]);
});

test("shortTime steps through minutes, hours, days and dates", () => {
  const now = new Date("2026-06-15T12:00:00Z");
  const at = (minutes: number) => shortTime(new Date(now.getTime() - minutes * 60_000), now);
  assert.deepEqual([0, 59, 60, 1439, 1440].map(at), ["now", "59m", "1h", "23h", "1d"]);
  assert.equal(at(30 * 1440), "May 16");
  assert.equal(at(300 * 1440), "Aug 19, 2025");
});
