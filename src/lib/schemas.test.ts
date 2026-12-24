import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_BODY, MAX_PHOTOS } from "./limits.ts";
import { feedSchema, handleSchema, newPostSchema } from "./schemas.ts";

test("handles are stored in lower case and follow the rules", () => {
  assert.equal(handleSchema.parse("  Yusuf.A "), "yusuf.a");
  for (const bad of ["ab", ".abc", "abc.", "a..b", "a b c", "abc/../d", "x".repeat(21)]) {
    assert.equal(handleSchema.safeParse(bad).success, false, bad);
  }
});

test("a post needs text or a photo, within the limits", () => {
  const photo = { file: new File(["x"], "x.png"), alt: "" };
  const valid = (body: string, photos: object[]) => newPostSchema.safeParse({ body, photos }).success;
  assert.equal(valid("   ", []), false);
  assert.equal(valid("", [photo]), true);
  assert.equal(valid("x".repeat(MAX_BODY), []), true);
  assert.equal(valid("x".repeat(MAX_BODY + 1), []), false);
  assert.equal(valid("hello", Array(MAX_PHOTOS + 1).fill(photo)), false);
});

test("unknown feeds are refused", () => {
  assert.equal(feedSchema.safeParse({ kind: "everything" }).success, false);
  assert.equal(feedSchema.safeParse({ kind: "posts" }).success, false);
});
