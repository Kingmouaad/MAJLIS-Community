import type { Metadata } from "next";
import { PostList } from "@/components/post/post-list";
import { PersonRow, Trending, WhoToFollow } from "@/components/shell/discover";
import { SearchBox } from "@/components/shell/search-box";
import { Empty } from "@/components/ui/empty";
import { Mark } from "@/components/ui/mark";
import { feedSchema } from "@/lib/schemas";
import { searchPeople, suggestPeople } from "@/server/people";
import { listPosts } from "@/server/posts";
import { requireUser } from "@/server/session";
import { listTrends } from "@/server/trends";

export const metadata: Metadata = { title: "Search" };

async function Results({ userId, q }: { userId: string; q: string }) {
  const feed = { kind: "search", q } as const;
  const [people, first] = await Promise.all([
    q.startsWith("#") ? [] : searchPeople(q),
    listPosts(userId, feed, null),
  ]);
  return (
    <>
      {people.length > 0 && (
        <ul aria-label="People" className="divide-y divide-line border-b-2 border-line">
          {people.map((person) => <PersonRow key={person.handle} person={person} />)}
        </ul>
      )}
      <PostList key={q} feed={feed} first={first} empty={<Empty>No posts match “{q}”.</Empty>} />
    </>
  );
}

async function Discover({ userId }: { userId: string }) {
  const [trends, people] = await Promise.all([listTrends(), suggestPeople(userId)]);
  return (
    <>
      <Empty art={<Mark className="mx-auto mb-4 size-16 text-ink" />}>Look for a word, a person or a #hashtag.</Empty>
      {/* Wide screens already show these in the side rail. */}
      <div className="px-5 xl:hidden">
        <Trending trends={trends} />
        <WhoToFollow people={people} />
      </div>
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const user = await requireUser();
  const feed = feedSchema.safeParse({ kind: "search", q: (await searchParams).q });
  const q = feed.success && feed.data.kind === "search" ? feed.data.q : null;
  return (
    <>
      <div className="page-header px-5 py-4">
        <h1 className="mb-3 text-[22px]">Search</h1>
        <SearchBox defaultValue={q ?? undefined} />
      </div>
      {q ? <Results userId={user.id} q={q} /> : <Discover userId={user.id} />}
    </>
  );
}
