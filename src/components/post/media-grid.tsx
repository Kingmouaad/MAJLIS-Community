"use client";

import Link from "next/link";
import { useRef } from "react";
import { loadPosts } from "@/actions/posts";
import { LoadMore } from "@/components/ui/load-more";
import { useEntrance } from "@/hooks/motion";
import { usePagedList } from "@/hooks/use-paged-list";
import type { Feed } from "@/lib/schemas";
import type { Page, PostView } from "@/lib/types";
import { PhotoTile } from "./photos";

/** The same pages of posts as PostList, shown as their photos. */
export function MediaGrid({ feed, first, empty }: { feed: Feed; first: Page<PostView>; empty: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const list = usePagedList(first, (cursor) => loadPosts(feed, cursor));
  useEntrance(ref, list.items.length);

  if (list.items.length === 0) return empty;
  return (
    <div ref={ref}>
      <div className="grid grid-cols-2 gap-[3px] p-[3px]">
        {list.items.flatMap((post) =>
          post.photos.map((photo) => (
            <Link key={photo.src} href={`/post/${post.threadId}`} data-enter className="block">
              <PhotoTile photo={photo} className="aspect-square" />
            </Link>
          )),
        )}
      </div>
      {list.hasMore && <LoadMore loading={list.loading} failed={list.failed} onLoad={list.loadMore} />}
    </div>
  );
}
