"use client";

import Link from "next/link";
import { markRead } from "@/actions/notifications";
import { Avatar } from "@/components/ui/avatar";
import { Icon, type IconName } from "@/components/ui/icon";
import { TimeAgo } from "@/components/ui/time-ago";
import { describe, type NotificationGroup } from "@/lib/notifications";
import type { NotificationKind } from "@/lib/types";

const ICONS: Record<NotificationKind, IconName | "@"> = {
  LIKE: "heart",
  REPLY: "comment",
  FOLLOW: "person",
  REPOST: "repost",
  MENTION: "@",
};

export function NotificationRow({ group }: { group: NotificationGroup }) {
  const { kind, actor, post, unread, createdAt } = group.latest;
  const icon = ICONS[kind];
  return (
    <Link
      data-enter
      href={post ? `/post/${post.threadId}` : `/u/${actor.handle}`}
      onClick={() => unread && void markRead(group.ids)}
      className={`flex gap-3.5 border-b-2 border-l-3 border-b-line px-5 py-4 -outline-offset-2 hover:bg-hover ${unread ? "border-l-accent bg-tint" : "border-l-transparent"}`}
    >
      <span className="relative self-start">
        <Avatar avatar={actor.avatar} size={42} />
        <span
          aria-hidden
          className={`absolute -bottom-1 -right-1.5 flex size-[22px] items-center justify-center border-2 border-bg text-[11px] font-black ${kind === "LIKE" || kind === "REPOST" ? "bg-accent text-on-accent" : "bg-ink text-bg"}`}
        >
          {icon === "@" ? "@" : <Icon name={icon} size={12} className={kind === "LIKE" ? "fill-current" : undefined} />}
        </span>
      </span>
      <span className="min-w-0 flex-1 text-sm leading-snug">
        <span className="block"><b className="font-black">{actor.name}</b>{describe(group)}</span>
        {post?.body && <span className="mt-1 line-clamp-2 block break-words text-muted">{post.body}</span>}
        <span className="mt-1 block text-xs text-muted"><TimeAgo date={createdAt} /></span>
      </span>
      {unread && <span className="mt-1 size-[9px] flex-none bg-accent"><span className="sr-only">Unread</span></span>}
    </Link>
  );
}
