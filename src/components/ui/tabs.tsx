import Link from "next/link";

/** The tab lives in the URL, so it survives a reload and can be shared. */
export function Tabs({ label, tabs }: { label: string; tabs: { name: string; href: string; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className="flex-1 border-b-2 border-transparent p-3 text-center text-sm font-black text-muted -outline-offset-2 hover:bg-hover aria-[current=page]:border-accent aria-[current=page]:text-ink"
        >
          {tab.name}
        </Link>
      ))}
    </nav>
  );
}
