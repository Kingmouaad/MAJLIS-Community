import Link from "next/link";
import { ComposeButton } from "@/components/composer/compose-button";
import { Icon } from "@/components/ui/icon";
import { Mark } from "@/components/ui/mark";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TabLink } from "./nav-link";

export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-[57px] items-center gap-2 border-b-2 border-line bg-bg/85 px-4 backdrop-blur-sm md:hidden">
      <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 text-xl font-black tracking-[-0.03em]"><Mark className="size-9" />MAJLIS</Link>
      <ThemeToggle className="size-11 p-0 [&>span]:sr-only" />
    </header>
  );
}

export function MobileTabBar({ handle, unread }: { handle: string; unread: number }) {
  return (
      <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-30 flex h-[62px] border-t-2 border-line bg-bg md:hidden">
        <TabLink href="/" icon="home" label="Home" />
        <TabLink href="/search" icon="search" label="Search" />
        <ComposeButton label="New post" className="btn btn-primary my-auto size-12 flex-none p-0">
          <Icon name="plus" size={24} />
        </ComposeButton>
        <TabLink href="/notifications" icon="bell" label="Alerts" badge={unread} />
        <TabLink href={`/u/${handle}`} icon="person" label="You" />
      </nav>
  );
}
