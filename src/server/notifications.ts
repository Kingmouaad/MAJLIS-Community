import "server-only";
import { countUnreadGroups } from "@/lib/notifications";
import { toPage } from "@/lib/pagination";
import type { NotificationKind, NotificationView, Page } from "@/lib/types";
import { db, type Tx } from "./db";
import { olderThan } from "./keyset";
import { personFields } from "./people";

const PAGE_SIZE = 30;

type Event = { actorId: string; kind: NotificationKind; postId?: string };

/** Takes the caller's transaction: the action and its notification are saved together or not at all. */
export async function notify(tx: Tx, recipientIds: string[], event: Event) {
  const others = recipientIds.filter((id) => id !== event.actorId);
  await tx.notification.createMany({
    data: others.map((recipientId) => ({ recipientId, ...event })),
    skipDuplicates: true,
  });
}

/** Undoing a like, repost or follow takes its notification back too. */
export async function withdraw(tx: Tx, recipientId: string, event: Event) {
  await tx.notification.deleteMany({ where: { recipientId, ...event } });
}

export async function listNotifications(
  userId: string,
  cursor: string | null,
): Promise<Page<NotificationView>> {
  const rows = await db.notification.findMany({
    where: { recipientId: userId, ...olderThan(cursor) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    select: {
      id: true,
      kind: true,
      createdAt: true,
      readAt: true,
      actor: { select: personFields },
      post: { select: { id: true, body: true, parentId: true, rootId: true } },
    },
  });
  const views = rows.map(({ readAt, post, ...row }) => ({
    ...row,
    unread: readAt === null,
    post: post && {
      id: post.id,
      threadId: post.rootId ?? post.id,
      body: post.body,
      isReply: post.rootId !== null,
      answersReply: post.parentId !== post.rootId,
    },
  }));
  return toPage(views, PAGE_SIZE);
}

export async function countUnread(userId: string): Promise<number> {
  const rows = await db.notification.groupBy({
    by: ["kind", "postId"],
    where: { recipientId: userId, readAt: null },
    _count: true,
  });
  return countUnreadGroups(rows.map(({ kind, _count }) => ({ kind, count: _count })));
}

/** Without `ids`, everything. The recipient check means ids of other people match nothing. */
export async function markRead(userId: string, ids?: string[]) {
  await db.notification.updateMany({
    where: { recipientId: userId, readAt: null, id: ids && { in: ids } },
    data: { readAt: new Date() },
  });
}
