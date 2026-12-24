"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { TimeAgo } from "@/components/ui/time-ago";
import { useEntrance } from "@/hooks/motion";
import type { PostView } from "@/lib/types";
import { DeleteButton } from "./delete-button";
import { LikeButton } from "./like-button";
import { Photos } from "./photos";
import { RepostButton } from "./repost-button";
import { RichText } from "./rich-text";
import { ShareButton } from "./share-button";

function Stat({ count, label }: { count: number; label: string }) {
  return (
    <span>
      <b className="font-black">{count.toLocaleString("en-US")}</b> <span className="text-muted">{count === 1 ? label : `${label}s`}</span>
    </span>
  );
}

export function PostDetail({ post, replyInputId }: { post: PostView; replyInputId: string }) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();
  useEntrance(ref);
  const { id, author } = post;
  const profile = `/u/${author.handle}`;

  return (
    <article ref={ref} className="px-5 pt-5">
      <div data-enter className="flex items-center gap-3">
        <Link href={profile} tabIndex={-1} aria-hidden><Avatar avatar={author.avatar} size={48} /></Link>
        <div className="min-w-0 flex-1">
          <Link href={profile} className="block truncate font-black hover:underline">{author.name}</Link>
          <p className="text-[13px] text-muted">@{author.handle}</p>
        </div>
        {post.mine && <DeleteButton postId={id} noun="post" onDeleted={() => router.replace("/")} />}
      </div>
      <div data-enter>
        <RichText body={post.body} className="mt-4 text-[19px] leading-normal" />
        <Photos photos={post.photos} />
      </div>
      <p className="mt-4 text-[13px] text-muted"><TimeAgo date={post.createdAt} /> · via MAJLIS</p>
      <div className="mt-3.5 flex gap-5 border-y-2 border-line py-3 text-sm">
        <Stat count={post.likeCount} label="Like" />
        <Stat count={post.replyCount} label="Comment" />
        <Stat count={post.repostCount} label="Repost" />
      </div>
      <div className="flex items-center justify-around py-1.5">
        <LikeButton postId={id} liked={post.liked} count={post.likeCount} iconSize={21} showCount={false} />
        <label htmlFor={replyInputId} title="Reply" className="p-2 text-muted hover:text-accent">
          <Icon name="comment" size={21} />
        </label>
        <RepostButton postId={id} reposted={post.reposted} count={post.repostCount} iconSize={21} showCount={false} />
        <ShareButton postId={id} iconSize={21} />
      </div>
    </article>
  );
}
