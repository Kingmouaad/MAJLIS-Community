import { Suspense } from "react";
import { ComposerProvider } from "@/components/composer/composer-context";
import { MobileTabBar, MobileTopBar } from "@/components/shell/mobile-bars";
import { SideNav } from "@/components/shell/side-nav";
import { SideRail } from "@/components/shell/side-rail";
import { ToastProvider } from "@/hooks/toast";
import { countUnread } from "@/server/notifications";
import { requireUser } from "@/server/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await countUnread(user.id);
  const me = { handle: user.handle, name: user.name, avatar: user.avatar ?? 0, image: user.image ?? null };
  return (
    <ToastProvider>
      <ComposerProvider me={me}>
        <MobileTopBar />
        <div className="mx-auto flex max-w-[1320px] items-start justify-center">
          <SideNav me={me} unread={unread} />
          <main className="flex min-h-[calc(100dvh-57px)] w-full min-w-0 max-w-[600px] flex-col pb-[62px] md:min-h-dvh md:border-x-2 md:border-line md:pb-0">
            {children}
          </main>
          {/* The rail streams in on its own, so its queries never delay the feed. */}
          <Suspense fallback={<div className="hidden w-[344px] flex-none xl:block" />}>
            <SideRail userId={user.id} />
          </Suspense>
        </div>
        <MobileTabBar handle={me.handle} unread={unread} />
      </ComposerProvider>
    </ToastProvider>
  );
}
