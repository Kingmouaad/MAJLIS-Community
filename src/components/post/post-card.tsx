"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { TimeAgo } from "@/components/ui/time-ago";
import { compactCount } from "@/lib/format";
import type { PostView } from "@/lib/types";
import { DeleteButton } from "./delete-button";
import { LikeButton } from "./like-button";
import { Photos } from "./photos";
import { RepostButton } from "./repost-button";
import { RichText } from "./rich-text";
import { ShareButton } from "./share-button";

export function PostCard({ post, onDeleted }: { post: PostView; onDeleted: () => void }) {
  const router = useRouter();
  const { id, author } = post;
  const isReply = post.threadId !== id;
  const href = `/post/${post.threadId}`;
  const profile = `/u/${author.handle}`;

  // A larger target for the mouse. Keyboards and screen readers use the link on the time.
  function openFromCard(event: React.MouseEvent) {
    const onControl = (event.target as Element).closest("a, button, dialog");
    if (!onControl && !window.getSelection()?.toString()) router.push(href);
  }

  return (
    <article
      data-enter
      onClick={openFromCard}
      className="flex cursor-pointer gap-3.5 border-b-2 border-line px-5 pb-3 pt-5 hover:bg-hover"
    >
      <Link href={profile} tabIndex={-1} aria-hidden className="self-start">
        <Avatar avatar={author.avatar} size={44} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 break-words">
            <Link href={profile} className="mr-1.5 font-black hover:underline">{author.name}</Link>
            <span className="text-[13px] text-muted">
              @{author.handle} · <Link href={href} aria-label="Open post" className="hover:underline"><TimeAgo date={post.createdAt} /></Link>
            </span>
          </p>
          {post.mine && <DeleteButton postId={id} noun={isReply ? "reply" : "post"} onDeleted={onDeleted} />}
        </div>
        {post.replyingTo && (
          <p className="text-[13px] text-muted">
            Replying to <Link href={`/u/${post.replyingTo}`} className="text-accent hover:underline">@{post.replyingTo}</Link>
          </p>
        )}
        <RichText body={post.body} className="mt-1" />
        <Photos photos={post.photos} />
        <div className="mt-2 flex max-w-[400px] items-center gap-2">
          <LikeButton postId={id} liked={post.liked} count={post.likeCount} />
          <Link href={href} aria-label={`Replies, ${post.replyCount}`} title="Comment" className="inline-flex items-center gap-1.5 px-2 py-1.5 text-muted hover:text-accent">
            <Icon name="comment" />
            <span className="text-[13px]">{compactCount(post.replyCount)}</span>
          </Link>
          {!isReply && <RepostButton postId={id} reposted={post.reposted} count={post.repostCount} />}
          <span className="ml-auto"><ShareButton postId={post.threadId} /></span>
        </div>
      </div>
    </article>
  );
}
