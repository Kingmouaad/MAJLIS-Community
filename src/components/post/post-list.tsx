"use client";

import { useRef } from "react";
import { loadPosts } from "@/actions/posts";
import { LoadMore } from "@/components/ui/load-more";
import { useEntrance } from "@/hooks/motion";
import { usePagedList } from "@/hooks/use-paged-list";
import type { Feed } from "@/lib/schemas";
import type { Page, PostView } from "@/lib/types";
import { PostCard } from "./post-card";

/** Any list of posts. `empty` shows when there are none, `end` after the last one. */
export function PostList({
  feed,
  first,
  empty,
  end,
}: {
  feed: Feed;
  first: Page<PostView>;
  empty: React.ReactNode;
  end?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const list = usePagedList(first, (cursor) => loadPosts(feed, cursor));
  useEntrance(ref, list.items.length);

  if (list.items.length === 0) return empty;
  return (
    <div ref={ref}>
      {list.items.map((post) => (
        <PostCard key={post.id} post={post} onDeleted={() => list.remove(post.id)} />
      ))}
      {list.hasMore ? <LoadMore loading={list.loading} failed={list.failed} onLoad={list.loadMore} /> : end}
    </div>
  );
}
