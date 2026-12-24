import type { Metadata } from "next";
import { MarkAllRead } from "@/components/notifications/mark-all-read";
import { NotificationList } from "@/components/notifications/notification-list";
import { countUnread, listNotifications } from "@/server/notifications";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const [first, unread] = await Promise.all([listNotifications(user.id, null), countUnread(user.id)]);
  return (
    <>
      <div className="page-header flex min-h-[61px] items-center justify-between px-5 py-3">
        <h1 className="text-[22px]">Notifications</h1>
        {unread > 0 && <MarkAllRead />}
      </div>
      <NotificationList first={first} />
    </>
  );
}
