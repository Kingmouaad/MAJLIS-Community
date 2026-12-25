"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";

type NavLinkProps = { href: string; icon: IconName; label: string; badge?: number; className?: string };

/** One row in the side navigation. */
export function SideLink({ href, icon, label, badge = 0, className = "" }: NavLinkProps) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3.5 border-l-3 border-transparent p-3 text-[17px] font-black hover:bg-hover aria-[current=page]:border-accent aria-[current=page]:bg-tint ${className}`}
    >
      <span className="relative">
        <Icon name={icon} size={22} />
        {badge > 0 && (
          <span aria-hidden className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center bg-accent px-0.5 text-[9px] text-on-accent">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      {label}
      {badge > 0 && <span className="sr-only">, {badge} unread</span>}
    </Link>
  );
}

/** One tab in the bar at the bottom of a phone. */
export function TabLink({ href, icon, label, badge = 0 }: NavLinkProps) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex flex-1 flex-col items-center gap-0.5 pb-3 pt-2.5 text-[10px] font-black text-muted -outline-offset-2 aria-[current=page]:text-accent"
    >
      <span className="relative">
        <Icon name={icon} size={23} />
        {badge > 0 && <span aria-hidden className="absolute -right-1 -top-0.5 size-2 bg-accent" />}
      </span>
      {label}
      {badge > 0 && <span className="sr-only">, {badge} unread</span>}
    </Link>
  );
}
