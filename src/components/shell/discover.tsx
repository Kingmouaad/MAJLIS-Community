import Link from "next/link";
import { FollowButton } from "@/components/profile/follow-button";
import { Avatar } from "@/components/ui/avatar";
import type { Person, Trend } from "@/lib/types";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 border border-line">
      <h2 className="border-b-2 border-line px-4 py-3.5 text-[17px]">{title}</h2>
      {children}
    </section>
  );
}

export function Trending({ trends }: { trends: Trend[] }) {
  return (
    <Panel title="Trending">
      {trends.length === 0 && <p className="p-4 text-sm text-muted">Nothing yet. Add a #hashtag to a post to start a topic.</p>}
      <ul className="divide-y divide-line">
        {trends.map(({ tag, category, count }) => (
          <li key={tag}>
            <Link href={`/search?q=${encodeURIComponent(tag)}`} className="block px-4 py-3 -outline-offset-2 hover:bg-hover">
              <span className="block text-[11px] text-muted">{category}</span>
              <span className="block text-[15px] font-black text-accent">{tag}</span>
              <span className="block text-xs text-muted">{count.toLocaleString("en-US")} {count === 1 ? "post" : "posts"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function PersonRow({ person, children }: { person: Person; children?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2.5 px-4 py-3">
      <Link href={`/u/${person.handle}`} className="flex min-w-0 flex-1 items-center gap-2.5">
        <Avatar avatar={person.avatar} size={40} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-black">{person.name}</span>
          <span className="block truncate text-xs text-muted">@{person.handle}</span>
        </span>
      </Link>
      {children}
    </li>
  );
}

export function WhoToFollow({ people }: { people: Person[] }) {
  return (
    <Panel title="Who to follow">
      {people.length === 0 && <p className="p-4 text-sm text-muted">You already follow everyone here.</p>}
      <ul className="divide-y divide-line">
        {people.map((person) => (
          <PersonRow key={person.handle} person={person}>
            <FollowButton handle={person.handle} followed={false} size="small" />
          </PersonRow>
        ))}
      </ul>
    </Panel>
  );
}
