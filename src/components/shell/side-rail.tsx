import { suggestPeople } from "@/server/people";
import { listTrends } from "@/server/trends";
import { Trending, WhoToFollow } from "./discover";
import { SearchBox } from "./search-box";

export async function SideRail({ userId }: { userId: string }) {
  const [trends, people] = await Promise.all([listTrends(), suggestPeople(userId)]);
  return (
    <aside aria-label="Discover" className="sticky top-0 hidden h-dvh w-[344px] flex-none overflow-y-auto px-5 pb-10 pt-5 xl:block">
      <div className="mb-5"><SearchBox /></div>
      <Trending trends={trends} />
      <WhoToFollow people={people} />
      <p className="mx-1 text-[11px] text-muted">MAJLIS · a quiet place to gather</p>
    </aside>
  );
}
