import Link from "next/link";
import { ComposeButton } from "@/components/composer/compose-button";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { Person } from "@/lib/types";
import { TabLink } from "./nav-link";

export function MobileTopBar({ me }: { me: Person }) {
  return (
    <header className="sticky top-0 z-30 flex h-[57px] items-center gap-2 border-b-2 border-line bg-bg/85 px-4 backdrop-blur-sm md:hidden">
      <Link href="/" className="mr-auto text-lg font-black text-accent">MAJLIS</Link>
      <ThemeToggle className="px-2.5 py-1.5 text-xs" />
      <Link href="/search" aria-label="Search" className="p-2"><Icon name="search" size={20} /></Link>
      <Link href={`/u/${me.handle}`} aria-label="Your profile"><Avatar avatar={me.avatar} size={32} /></Link>
    </header>
  );
}

export function MobileTabBar({ handle, unread }: { handle: string; unread: number }) {
  return (
    <>
      <ComposeButton label="New post" className="btn btn-primary fixed bottom-20 right-4 z-30 size-14 p-0 shadow-pop md:hidden" hideOnThreads>
        <Icon name="plus" size={24} />
      </ComposeButton>
      <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-30 flex h-[62px] border-t-2 border-line bg-bg md:hidden">
        <TabLink href="/" icon="home" label="Home" />
        <TabLink href="/notifications" icon="bell" label="Alerts" badge={unread} />
        <TabLink href={`/u/${handle}`} icon="person" label="You" />
      </nav>
    </>
  );
}
