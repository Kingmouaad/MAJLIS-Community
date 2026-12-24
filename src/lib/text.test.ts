import assert from "node:assert/strict";
import { test } from "node:test";
import { hashtagsIn, mentionsIn, tokenize } from "./text.ts";

test("tokens put back together give exactly the original text", () => {
  const body = "Salam @Ibrahim.K, see #Sabr!\n<script>alert(1)</script>";
  assert.equal(tokenize(body).map((token) => token.text).join(""), body);
  assert.deepEqual(tokenize(body)[1], { kind: "mention", text: "@Ibrahim.K", handle: "ibrahim.k" });
});

test("hashtags ignore case, accept any alphabet and keep the first spelling", () => {
  assert.deepEqual(hashtagsIn("#Sabr #sabr #صبر"), [
    { name: "sabr", label: "Sabr" },
    { name: "صبر", label: "صبر" },
  ]);
});

test("email addresses and URL parts are not mentions or hashtags", () => {
  assert.deepEqual(mentionsIn("write to me@example.com or @bilal. Thanks @bilal"), ["bilal"]);
  assert.deepEqual(hashtagsIn("example.com/#section and a#b"), []);
});
