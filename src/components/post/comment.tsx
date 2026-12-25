"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { TimeAgo } from "@/components/ui/time-ago";
import type { PostView } from "@/lib/types";
import { DeleteButton } from "./delete-button";
import { LikeButton } from "./like-button";
import { RichText } from "./rich-text";

/** Your new reply can land far from the reply bar, so bring it into view. */
const showArrival = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center" });

/** One reply, at either level of a thread. */
export function Comment({ comment, fresh = false, onReply, onDeleted }: { comment: PostView; /** Just written by the reader. */ fresh?: boolean; onReply: () => void; onDeleted: () => void }) {
  const { id, author } = comment;
  const profile = `/u/${author.handle}`;
  return (
    <div data-enter ref={fresh ? showArrival : undefined} className={`flex gap-2.5 px-5 pt-3.5 ${fresh ? "animate-arrive" : ""}`}>
      <Link href={profile} tabIndex={-1} aria-hidden className="self-start"><Avatar avatar={author.avatar} size={34} /></Link>
      <div className="min-w-0 flex-1">
        <p className="break-words">
          <Link href={profile} className="mr-1.5 text-sm font-black hover:underline">{author.name}</Link>
          <span className="text-xs text-muted">@{author.handle} · <TimeAgo date={comment.createdAt} /></span>
        </p>
        <RichText body={comment.body} className="mt-0.5 text-[15px] leading-normal" />
        <div className="-ml-2 flex items-center gap-1">
          <LikeButton postId={id} liked={comment.liked} count={comment.likeCount} iconSize={15} />
          <button type="button" onClick={onReply} className="tap px-2 text-[13px]" aria-label={`Reply to @${author.handle}`}>Reply</button>
          {comment.mine && <DeleteButton postId={id} noun="reply" onDeleted={onDeleted} />}
        </div>
      </div>
    </div>
  );
}
