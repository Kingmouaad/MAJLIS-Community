import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ComposeButton } from "@/components/composer/compose-button";
import { Avatar } from "@/components/ui/avatar";
import { Mark } from "@/components/ui/mark";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { Person } from "@/lib/types";
import { SideLink } from "./nav-link";

export function SideNav({ me, unread }: { me: Person; unread: number }) {
  const profile = `/u/${me.handle}`;
  return (
    <header className="sticky top-0 hidden h-dvh w-56 flex-none flex-col gap-0.5 overflow-y-auto px-4 pb-5 pt-6 md:flex lg:w-[262px]">
      <Link href="/" className="mb-4 flex items-center gap-2.5 px-2 text-2xl font-black tracking-[-0.03em]"><Mark className="size-10" />MAJLIS</Link>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        <SideLink href="/" icon="home" label="Home" />
        <SideLink href="/search" icon="search" label="Search" className="xl:hidden" />
        <SideLink href="/notifications" icon="bell" label="Notifications" badge={unread} />
        <SideLink href={profile} icon="person" label="Profile" />
      </nav>
      <ComposeButton className="btn btn-primary mt-4 p-3.5 text-[15px]">Post</ComposeButton>
      <ThemeToggle className="mt-auto self-start" />
      <div className="mt-3 flex items-center gap-2 border-t-2 border-line pt-2">
        <Link href={profile} className="flex min-w-0 flex-1 items-center gap-2.5 p-2 hover:bg-hover">
          <Avatar avatar={me.avatar} size={38} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-black">{me.name}</span>
            <span className="block truncate text-xs text-muted">@{me.handle}</span>
          </span>
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
