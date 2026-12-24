"use client";

import { useRef } from "react";
import { loadNotifications } from "@/actions/notifications";
import { Empty } from "@/components/ui/empty";
import { LoadMore } from "@/components/ui/load-more";
import { useEntrance } from "@/hooks/motion";
import { usePagedList } from "@/hooks/use-paged-list";
import { groupNotifications } from "@/lib/notifications";
import type { NotificationView, Page } from "@/lib/types";
import { NotificationRow } from "./notification-row";

export function NotificationList({ first }: { first: Page<NotificationView> }) {
  const ref = useRef<HTMLDivElement>(null);
  const list = usePagedList(first, loadNotifications);
  // Grouping all loaded rows at once means a group is never split between two pages.
  const groups = groupNotifications(list.items);
  useEntrance(ref, groups.length);

  if (groups.length === 0) return <Empty title="All quiet">Likes, replies and new followers will show up here.</Empty>;
  return (
    <div ref={ref}>
      {groups.map((group) => (
        <NotificationRow key={group.latest.id} group={group} />
      ))}
      {list.hasMore && <LoadMore loading={list.loading} failed={list.failed} onLoad={list.loadMore} />}
    </div>
  );
}
