import type { NotificationKind, NotificationView } from "./types.ts";

const GROUPED: NotificationKind[] = ["LIKE", "REPOST"];

export type NotificationGroup = {
  /** The newest event stands for the group. */
  latest: NotificationView;
  ids: string[];
  others: number;
};

/** "Aisha and 6 others liked your post": likes and reposts of one post share a row. */
export function groupNotifications(list: NotificationView[]): NotificationGroup[] {
  const groups = new Map<string, NotificationGroup>();
  for (const item of list) {
    const key =
      GROUPED.includes(item.kind) && item.post
        ? `${item.kind}:${item.post.id}:${item.unread}`
        : item.id;
    const group = groups.get(key);
    if (group) {
      group.ids.push(item.id);
      group.others += 1;
    } else {
      groups.set(key, { latest: item, ids: [item.id], others: 0 });
    }
  }
  return [...groups.values()];
}

/** The badge counts rows as the page shows them, so ten likes on one post count once. */
export function countUnreadGroups(rows: { kind: NotificationKind; count: number }[]): number {
  return rows.reduce((sum, row) => sum + (GROUPED.includes(row.kind) ? 1 : row.count), 0);
}

export function describe({ latest, others }: NotificationGroup): string {
  const crowd = others === 0 ? "" : ` and ${others} ${others === 1 ? "other" : "others"}`;
  const thing = latest.post?.isReply ? "reply" : "post";
  switch (latest.kind) {
    case "LIKE":
      return `${crowd} liked your ${thing}`;
    case "REPOST":
      return `${crowd} reposted your reflection`;
    case "REPLY":
      return ` replied to your ${latest.post?.answersReply ? "comment" : "post"}`;
    case "MENTION":
      return " mentioned you";
    case "FOLLOW":
      return " followed you";
  }
}
