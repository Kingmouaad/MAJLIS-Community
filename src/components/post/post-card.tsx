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

/** A thought this short is set larger, like a line on the wall. */
const SHORT = 90;

export function PostCard({ post, eager = false, onDeleted }: { post: PostView; eager?: boolean; onDeleted: () => void }) {
  const router = useRouter();
  const { id, author } = post;
  const isReply = post.threadId !== id;
  const href = `/post/${post.threadId}`;
  const profile = `/u/${author.handle}`;
  const short = post.body.length <= SHORT && post.photos.length === 0 && !isReply;

  // A larger target for the mouse. Keyboards and screen readers use the link on the time.
  function openFromCard(event: React.MouseEvent) {
    const onControl = (event.target as Element).closest("a, button, dialog");
    if (!onControl && !window.getSelection()?.toString()) router.push(href);
  }

  return (
    <article
      data-enter
      onClick={openFromCard}
      className="cursor-pointer border-b-2 border-line px-5 pb-2 pt-5 hover:bg-hover"
    >
      {post.passedOnBy && (
        <p className="-mt-1 mb-2.5 flex items-center gap-2 pl-[36px] text-[13px] text-muted">
          <Icon name="repost" size={15} /> <span><b className="font-black">{post.passedOnBy}</b> passed this on</span>
        </p>
      )}
      <div className="flex gap-3.5">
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
          <RichText body={post.body} className={short ? "mt-1.5 text-[21px] leading-[1.35] tracking-[-0.01em]" : "mt-1 text-base"} />
          <Photos photos={post.photos} eager={eager} />
          <div className="-ml-2 mt-2 flex items-center gap-1">
            <LikeButton postId={id} liked={post.liked} count={post.likeCount} />
            <Link href={href} aria-label={`Replies, ${post.replyCount}`} title="Comment" className="tap px-2">
              <Icon name="comment" />
              <span className="text-[13px]">{compactCount(post.replyCount)}</span>
              {post.voices.length > 0 && (
                <span className="ml-0.5 flex -space-x-1.5">
                  {post.voices.map((avatar, i) => <span key={i} className="border-2 border-bg"><Avatar avatar={avatar} size={18} /></span>)}
                </span>
              )}
            </Link>
            {!isReply && <RepostButton postId={id} reposted={post.reposted} count={post.repostCount} />}
            <span className="ml-auto"><ShareButton postId={post.threadId} /></span>
          </div>
        </div>
      </div>
    </article>
  );
}
