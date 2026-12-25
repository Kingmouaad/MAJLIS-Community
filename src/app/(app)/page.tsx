import Link from "next/link";
import { Room, ROOM_SEATS } from "@/components/home/room";
import { PostList } from "@/components/post/post-list";
import { Empty } from "@/components/ui/empty";
import { Mark } from "@/components/ui/mark";
import { Tabs } from "@/components/ui/tabs";
import { listVoices } from "@/server/people";
import { listPosts } from "@/server/posts";
import { requireUser } from "@/server/session";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();
  const following = (await searchParams).tab === "following";
  const feed = { kind: following ? "following" : "foryou" } as const;
  const [first, voices] = await Promise.all([listPosts(user.id, feed, null), listVoices(ROOM_SEATS)]);

  return (
    <>
      <div className="page-header">
        <h1 className="px-5 pb-3 pt-4 text-[22px]">Home</h1>
        <Tabs
          label="Feeds"
          tabs={[
            { name: "For you", href: "/", active: !following },
            { name: "Following", href: "/?tab=following", active: following },
          ]}
        />
      </div>
      <Room voices={voices} me={user.handle} />
      <PostList
        key={feed.kind}
        feed={feed}
        first={first}
        empty={
          following ? (
            <Empty title="Your Following feed is quiet">
              <p>Follow a few voices and their reflections will gather here.</p>
              <Link href="/" className="btn btn-primary mt-4">Browse For you</Link>
            </Empty>
          ) : (
            <Empty title="Nothing here yet">Be the first to share a reflection.</Empty>
          )
        }
        end={
          <Empty art={<Mark filled className="mx-auto mb-4 size-16 text-ink" />}>
            You&apos;re all caught up. Come back after Maghrib.
          </Empty>
        }
      />
    </>
  );
}
