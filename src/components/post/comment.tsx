"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { TimeAgo } from "@/components/ui/time-ago";
import type { PostView } from "@/lib/types";
import { DeleteButton } from "./delete-button";
import { LikeButton } from "./like-button";
import { RichText } from "./rich-text";

/** One reply, at either level of a thread. */
export function Comment({ comment, onReply, onDeleted }: { comment: PostView; onReply: () => void; onDeleted: () => void }) {
  const { id, author } = comment;
  const profile = `/u/${author.handle}`;
  return (
    <div data-enter className="flex gap-2.5 px-5 pb-2 pt-3.5">
      <Link href={profile} tabIndex={-1} aria-hidden className="self-start"><Avatar avatar={author.avatar} size={34} /></Link>
      <div className="min-w-0 flex-1">
        <p className="break-words">
          <Link href={profile} className="mr-1.5 text-sm font-black hover:underline">{author.name}</Link>
          <span className="text-xs text-muted">@{author.handle} · <TimeAgo date={comment.createdAt} /></span>
        </p>
        <RichText body={comment.body} className="mt-0.5 text-sm leading-normal" />
        <div className="mt-1 flex items-center gap-3">
          <LikeButton postId={id} liked={comment.liked} count={comment.likeCount} iconSize={15} />
          <button type="button" onClick={onReply} className="p-1 text-xs text-muted hover:text-accent" aria-label={`Reply to @${author.handle}`}>Reply</button>
          {comment.mine && <DeleteButton postId={id} noun="reply" onDeleted={onDeleted} />}
        </div>
      </div>
    </div>
  );
}
