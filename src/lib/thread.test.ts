import assert from "node:assert/strict";
import { test } from "node:test";
import { placeReply } from "./thread.ts";

test("replies never go deeper than two levels", () => {
  const post = { id: "post", parentId: null, rootId: null };
  const comment = { id: "comment", ...placeReply(post) };
  const nested = { id: "nested", ...placeReply(comment) };
  assert.deepEqual(comment, { id: "comment", rootId: "post", parentId: "post" });
  assert.deepEqual(nested, { id: "nested", rootId: "post", parentId: "comment" });
  assert.deepEqual(placeReply(nested), { rootId: "post", parentId: "comment" });
});
