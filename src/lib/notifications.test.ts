import assert from "node:assert/strict";
import { test } from "node:test";
import { countUnreadGroups, describe, groupNotifications } from "./notifications.ts";
import type { NotificationKind, NotificationView } from "./types.ts";

function event(id: string, kind: NotificationKind, postId: string | null, unread = true): NotificationView {
  return {
    id,
    kind,
    unread,
    actor: { handle: id, name: id, avatar: 0, image: null },
    createdAt: new Date(0),
    post: postId ? { id: postId, threadId: postId, body: "", isReply: false, answersReply: false } : null,
  };
}

test("likes of one post become one row led by the newest", () => {
  const list = [event("a", "LIKE", "p"), event("b", "REPLY", "r"), event("c", "LIKE", "p"), event("d", "LIKE", "p")];
  const groups = groupNotifications(list);
  assert.deepEqual(groups.map((group) => group.ids), [["a", "c", "d"], ["b"]]);
  assert.equal(describe(groups[0]), " and 2 others liked your post");
});

test("read and unread likes, and separate follows, stay apart", () => {
  const list = [event("a", "LIKE", "p"), event("b", "LIKE", "p", false), event("c", "FOLLOW", null), event("d", "FOLLOW", null)];
  assert.equal(groupNotifications(list).length, 4);
});

test("the badge counts rows, not events", () => {
  assert.equal(countUnreadGroups([{ kind: "LIKE", count: 9 }, { kind: "FOLLOW", count: 2 }]), 3);
});
