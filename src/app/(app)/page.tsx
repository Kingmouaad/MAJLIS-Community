import Link from "next/link";
import { ComposeButton } from "@/components/composer/compose-button";
import { PostList } from "@/components/post/post-list";
import { Avatar } from "@/components/ui/avatar";
import { Empty } from "@/components/ui/empty";
import { Tabs } from "@/components/ui/tabs";
import { listPosts } from "@/server/posts";
import { requireUser } from "@/server/session";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();
  const following = (await searchParams).tab === "following";
  const feed = { kind: following ? "following" : "foryou" } as const;
  const first = await listPosts(user.id, feed, null);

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
      <ComposeButton className="hidden w-full items-center gap-3.5 border-b-2 border-line px-5 py-4 text-left -outline-offset-2 md:flex">
        <Avatar avatar={user.avatar ?? 0} size={44} />
        <span className="flex-1 text-[17px] text-muted">Share a reflection…</span>
        <span aria-hidden className="btn btn-primary">Post</span>
      </ComposeButton>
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
        end={<Empty>You&apos;re all caught up. Come back after Maghrib.</Empty>}
      />
    </>
  );
}
